from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from auth import get_authenticated_user
from database import get_db
from models import Notification, User
from notifications import purge_old

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


class NotificationView(BaseModel):
    id: int
    kind: str
    title: str
    body: str
    link: str
    read: bool
    created_at: datetime


@router.get("", response_model=list[NotificationView])
def my_notifications(
    limit: int = Query(default=30, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_authenticated_user),
):
    purge_old(db)
    db.commit()
    rows = (
        db.query(Notification)
        .filter(Notification.recipient_id == user.id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        NotificationView(id=row.id, kind=row.kind, title=row.title, body=row.body, link=row.link or "",
                         read=row.read_at is not None, created_at=row.created_at)
        for row in rows
    ]


@router.get("/unread-count")
def unread_count(db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    count = db.query(Notification).filter(Notification.recipient_id == user.id, Notification.read_at.is_(None)).count()
    return {"unread": count}


@router.post("/{notification_id}/read", status_code=status.HTTP_204_NO_CONTENT)
def mark_read(notification_id: int, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    row = db.query(Notification).filter(Notification.id == notification_id, Notification.recipient_id == user.id).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy thông báo.")
    row.read_at = row.read_at or datetime.utcnow()
    db.commit()


@router.post("/read-all", status_code=status.HTTP_204_NO_CONTENT)
def mark_all_read(db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    db.query(Notification).filter(Notification.recipient_id == user.id, Notification.read_at.is_(None)).update(
        {"read_at": datetime.utcnow()}, synchronize_session=False
    )
    db.commit()
