"""The administrators' dashboard: accounts and sign-ins. Administrators only."""

from datetime import datetime, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from ai_guard import LOCAL_OFFSET, local_day_start
from auth import require_admin_user
from database import get_db
from models import LoginEvent, User

router = APIRouter(prefix="/api/admin-dashboard", tags=["Administration"])

LOG_DAYS = 90
SERIES_DAYS = 14


def purge_old_events(db: Session) -> None:
    db.query(LoginEvent).filter(LoginEvent.created_at < datetime.utcnow() - timedelta(days=LOG_DAYS)).delete(
        synchronize_session=False
    )
    db.commit()


def local_date(moment: datetime) -> str:
    return (moment + LOCAL_OFFSET).date().isoformat()


@router.get("/overview")
def overview(db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    purge_old_events(db)
    today = local_day_start()
    week = today - timedelta(days=6)

    roles = {role: count for role, count in db.query(User.role, func.count(User.id)).group_by(User.role)}
    statuses = {state: count for state, count in db.query(User.account_status, func.count(User.id)).group_by(User.account_status)}
    new_week = db.query(func.count(User.id)).filter(User.created_at >= week).scalar() or 0

    def people_since(start: datetime) -> int:
        return (
            db.query(func.count(func.distinct(LoginEvent.user_id)))
            .filter(LoginEvent.success.is_(True), LoginEvent.created_at >= start)
            .scalar()
            or 0
        )

    failed_today = (
        db.query(func.count(LoginEvent.id)).filter(LoginEvent.success.is_(False), LoginEvent.created_at >= today).scalar() or 0
    )

    # One row per day in Vietnam time: people who signed in, failed attempts
    first_day = today - timedelta(days=SERIES_DAYS - 1)
    days = {local_date(first_day + timedelta(days=offset) + timedelta(hours=1)): {"people": set(), "failed": 0} for offset in range(SERIES_DAYS)}
    for user_id, success, created_at in db.query(LoginEvent.user_id, LoginEvent.success, LoginEvent.created_at).filter(
        LoginEvent.created_at >= first_day
    ):
        day = days.get(local_date(created_at))
        if day is None:
            continue
        if success and user_id:
            day["people"].add(user_id)
        elif not success:
            day["failed"] += 1

    # Addresses with many failed attempts in the last 24 hours: possible password guessing
    suspicious = [
        {"ip_address": address, "failed": count}
        for address, count in db.query(LoginEvent.ip_address, func.count(LoginEvent.id))
        .filter(LoginEvent.success.is_(False), LoginEvent.created_at >= datetime.utcnow() - timedelta(hours=24))
        .group_by(LoginEvent.ip_address)
        .having(func.count(LoginEvent.id) >= 5)
        .order_by(func.count(LoginEvent.id).desc())
        .limit(10)
    ]

    return {
        "accounts": {
            "total": sum(roles.values()),
            "students": roles.get("student", 0),
            "teachers": roles.get("teacher", 0),
            "administrators": roles.get("admin", 0) + roles.get("moderator", 0),
            "pending": statuses.get("pending", 0),
            "rejected": statuses.get("rejected", 0),
            "new_this_week": new_week,
        },
        "sign_ins": {
            "people_today": people_since(today),
            "people_7_days": people_since(week),
            "failed_today": failed_today,
        },
        "daily": [{"date": date, "people": len(row["people"]), "failed": row["failed"]} for date, row in days.items()],
        "suspicious_addresses": suspicious,
        "log_days": LOG_DAYS,
    }


class AccountRow(BaseModel):
    id: int
    username: str
    full_name: str | None = None
    email: str
    role: str
    student_class: str = ""
    account_status: str
    is_active: bool
    created_at: datetime
    last_login_at: datetime | None = None

    class Config:
        from_attributes = True


@router.get("/accounts")
def accounts(
    q: str = Query(default="", max_length=100),
    role: Literal["all", "student", "teacher", "admin"] = "all",
    state: Literal["all", "verified", "pending", "rejected", "never_signed_in"] = "all",
    page: int = Query(default=1, ge=1),
    size: int = Query(default=50, ge=10, le=200),
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin_user),
):
    query = db.query(User)
    text = q.strip()
    if text:
        like = f"%{text}%"
        query = query.filter(or_(User.username.ilike(like), User.full_name.ilike(like), User.email.ilike(like), User.student_class.ilike(like)))
    if role == "admin":
        query = query.filter(User.role.in_(["admin", "moderator"]))
    elif role != "all":
        query = query.filter(User.role == role)
    if state == "never_signed_in":
        query = query.filter(User.last_login_at.is_(None))
    elif state != "all":
        query = query.filter(User.account_status == state)
    total = query.count()
    rows = (
        query.order_by(User.last_login_at.is_(None), User.last_login_at.desc(), User.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
        .all()
    )
    return {"total": total, "page": page, "size": size, "items": [AccountRow.model_validate(row) for row in rows]}


@router.get("/logins")
def logins(
    result: Literal["all", "success", "failed"] = "all",
    q: str = Query(default="", max_length=100),
    limit: int = Query(default=100, ge=10, le=500),
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin_user),
):
    purge_old_events(db)
    query = db.query(LoginEvent)
    if result != "all":
        query = query.filter(LoginEvent.success.is_(result == "success"))
    if q.strip():
        like = f"%{q.strip()}%"
        query = query.filter(or_(LoginEvent.username_attempt.ilike(like), LoginEvent.ip_address.ilike(like)))
    rows = query.order_by(LoginEvent.created_at.desc()).limit(limit).all()
    names = {
        user.id: (user.full_name or user.username, user.role)
        for user in db.query(User).filter(User.id.in_({row.user_id for row in rows if row.user_id}))
    }
    return [
        {
            "id": row.id,
            "created_at": row.created_at,
            "account": row.username_attempt,
            "name": names.get(row.user_id, (None, None))[0],
            "role": names.get(row.user_id, (None, None))[1],
            "success": row.success,
            "reason": row.reason,
            "ip_address": row.ip_address,
            "device": row.device,
        }
        for row in rows
    ]
