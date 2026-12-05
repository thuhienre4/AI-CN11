"""Automatic teacher verification, so that an administrator does not have to approve every teacher by hand.

Two paths, besides a school's invite code:
- colleagues: enough verified teachers of the same school confirm the person teaches there;
- school email: a one-time code sent to an address under a domain only the school hands out.
A request that neither path nor an administrator settles expires. Automatic verification never grants classes:
the classes a teacher claimed are only a claim, so an administrator assigns them."""

import hashlib
import hmac
import re
import secrets
import unicodedata
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from auth import (
    ACCOUNT_PENDING,
    ACCOUNT_REJECTED,
    ACCOUNT_VERIFIED,
    get_authenticated_user,
    is_administrator,
    is_verified,
    require_admin_user,
)
from config import settings
from database import get_db
from mailer import MailError, mail_configured, send_mail
from models import AccountReview, EmailCode, SchoolEmailDomain, TeacherProfile, TeacherVouch, User

router = APIRouter(prefix="/api/teacher-verification", tags=["Teacher verification"])

CODE_MINUTES = 10
CODE_ATTEMPTS = 5
CODE_INTERVAL_SECONDS = 60
CODES_PER_DAY = 5
DOMAIN_PATTERN = re.compile(r"^(?=.{4,120}$)([a-z0-9-]+\.)+[a-z]{2,}$")


# ---------------------------------------------------------------- shared rules
def normalise_school(name: str | None) -> str:
    """'THPT Nguyễn Huệ' and 'thpt nguyen hue' are the same school."""
    text = unicodedata.normalize("NFD", (name or "").replace("Đ", "D").replace("đ", "d"))
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn").casefold()
    return " ".join(re.sub(r"[^a-z0-9]+", " ", text).split())


def profile_of(db: Session, user_id: int) -> TeacherProfile | None:
    return db.query(TeacherProfile).filter(TeacherProfile.user_id == user_id).first()


def expire_stale_requests(db: Session) -> None:
    """Teachers still waiting after the allowed days are closed, with their identifiers erased."""
    cutoff = datetime.utcnow() - timedelta(days=settings.teacher_request_days)
    stale = (
        db.query(User)
        .filter(User.role == "teacher", User.account_status == ACCOUNT_PENDING, User.created_at < cutoff)
        .all()
    )
    for account in stale:
        account.account_status = ACCOUNT_REJECTED
        db.query(TeacherProfile).filter(TeacherProfile.user_id == account.id).update(
            {"staff_id": "", "school_phone": ""}, synchronize_session=False
        )
        db.add(
            AccountReview(
                user_id=account.id,
                reviewer_id=account.id,
                decision="expired",
                note=f"Quá {settings.teacher_request_days} ngày chưa được xác minh",
                classes="",
            )
        )
    if stale:
        db.commit()


def auto_verify(db: Session, account: User, decision: str, note: str, reviewer_id: int) -> None:
    account.account_status = ACCOUNT_VERIFIED
    account.student_class = ""  # classes are assigned by an administrator, never taken from the claim
    db.query(TeacherProfile).filter(TeacherProfile.user_id == account.id).update(
        {"staff_id": "", "school_phone": ""}, synchronize_session=False
    )
    db.add(AccountReview(user_id=account.id, reviewer_id=reviewer_id, decision=decision, note=note[:500], classes=""))


def require_pending_teacher(user: User = Depends(get_authenticated_user)) -> User:
    if user.role != "teacher" or user.account_status != ACCOUNT_PENDING:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Chỉ tài khoản giáo viên đang chờ xác minh mới dùng được chức năng này.")
    return user


def domain_of(email: str) -> str:
    return email.rsplit("@", 1)[-1].strip().lower() if "@" in email else ""


def matching_domain(db: Session, email: str) -> SchoolEmailDomain | None:
    domain = domain_of(email)
    if not domain:
        return None
    for item in db.query(SchoolEmailDomain).all():
        if domain == item.domain or domain.endswith("." + item.domain):
            return item
    return None


def code_hash(user_id: int, code: str) -> str:
    return hmac.new(settings.secret_key.encode(), f"{user_id}:{code}".encode(), hashlib.sha256).hexdigest()


def mask_email(email: str) -> str:
    name, _, domain = email.partition("@")
    return f"{name[:2]}***@{domain}"


# ---------------------------------------------------------------- the waiting teacher
@router.get("/status")
def verification_status(db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    expire_stale_requests(db)
    db.refresh(user)
    profile = profile_of(db, user.id)
    vouches = db.query(TeacherVouch).filter(TeacherVouch.teacher_id == user.id).count()
    domains = db.query(SchoolEmailDomain).order_by(SchoolEmailDomain.school_name).all()
    latest = (
        db.query(EmailCode)
        .filter(EmailCode.user_id == user.id, EmailCode.used_at.is_(None), EmailCode.expires_at > datetime.utcnow())
        .order_by(EmailCode.created_at.desc())
        .first()
    )
    return {
        "account_status": user.account_status,
        "school_name": profile.school_name if profile else "",
        "vouches": vouches,
        "vouches_required": settings.teacher_vouches_required,
        "expires_at": (user.created_at + timedelta(days=settings.teacher_request_days)).isoformat() + "Z"
        if user.account_status == ACCOUNT_PENDING and user.created_at
        else None,
        "email_available": mail_configured() and bool(domains),
        "school_domains": [{"domain": item.domain, "school_name": item.school_name} for item in domains],
        "code_sent_to": mask_email(latest.email) if latest else None,
    }


class CodeRequest(BaseModel):
    email: str = Field(min_length=6, max_length=150)


class CodeConfirm(BaseModel):
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


@router.post("/email/request")
def request_email_code(payload: CodeRequest, db: Session = Depends(get_db), user: User = Depends(require_pending_teacher)):
    email = payload.email.strip().lower()
    school = matching_domain(db, email)
    if school is None:
        raise HTTPException(status_code=422, detail="Email này không thuộc tên miền của trường nào đã đăng kí với hệ thống.")
    taken = db.query(TeacherProfile).filter(TeacherProfile.school_email == email, TeacherProfile.user_id != user.id).first()
    if taken:
        raise HTTPException(status_code=409, detail="Email trường này đã xác minh cho một tài khoản khác.")
    if not mail_configured():
        raise HTTPException(status_code=503, detail="Hệ thống chưa cấu hình gửi email. Hãy dùng cách nhờ đồng nghiệp xác nhận.")

    now = datetime.utcnow()
    recent = db.query(EmailCode).filter(EmailCode.user_id == user.id, EmailCode.created_at > now - timedelta(days=1))
    if recent.count() >= CODES_PER_DAY:
        raise HTTPException(status_code=429, detail="Em đã yêu cầu quá nhiều mã hôm nay. Vui lòng thử lại ngày mai.")
    if recent.filter(EmailCode.created_at > now - timedelta(seconds=CODE_INTERVAL_SECONDS)).count():
        raise HTTPException(status_code=429, detail="Vui lòng chờ một phút trước khi yêu cầu mã mới.")

    code = f"{secrets.randbelow(1_000_000):06d}"
    # A new code replaces any earlier one
    db.query(EmailCode).filter(EmailCode.user_id == user.id, EmailCode.used_at.is_(None)).update({"used_at": now}, synchronize_session=False)
    record = EmailCode(user_id=user.id, email=email, code_hash=code_hash(user.id, code), expires_at=now + timedelta(minutes=CODE_MINUTES))
    db.add(record)
    db.commit()
    try:
        send_mail(
            email,
            "Mã xác minh giáo viên EngineLab",
            f"Mã xác minh của bạn là {code}.\n"
            f"Mã có hiệu lực {CODE_MINUTES} phút và chỉ dùng một lần. "
            "Nếu bạn không yêu cầu mã này, hãy bỏ qua email.\n\nEngineLab AI",
        )
    except MailError as exc:
        db.delete(record)
        db.commit()
        raise HTTPException(status_code=503, detail="Chưa gửi được email. Vui lòng thử lại sau.") from exc
    return {"sent_to": mask_email(email), "expires_in_minutes": CODE_MINUTES}


@router.post("/email/confirm")
def confirm_email_code(payload: CodeConfirm, db: Session = Depends(get_db), user: User = Depends(require_pending_teacher)):
    record = (
        db.query(EmailCode)
        .filter(EmailCode.user_id == user.id, EmailCode.used_at.is_(None), EmailCode.expires_at > datetime.utcnow())
        .order_by(EmailCode.created_at.desc())
        .first()
    )
    if record is None:
        raise HTTPException(status_code=422, detail="Mã đã hết hạn hoặc chưa được gửi. Hãy yêu cầu mã mới.")
    if record.attempts >= CODE_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Nhập sai quá nhiều lần. Hãy yêu cầu mã mới.")
    if not hmac.compare_digest(record.code_hash, code_hash(user.id, payload.code)):
        record.attempts += 1
        db.commit()
        raise HTTPException(status_code=422, detail=f"Mã không đúng. Còn {CODE_ATTEMPTS - record.attempts} lần thử.")

    school = matching_domain(db, record.email)
    record.used_at = datetime.utcnow()
    profile = profile_of(db, user.id)
    if profile is None:
        profile = TeacherProfile(user_id=user.id, school_name=school.school_name if school else "", subjects="")
        db.add(profile)
    profile.school_email = record.email
    if school:
        profile.school_name = school.school_name  # the school the domain belongs to, not the one typed in
    auto_verify(db, user, "school_email", f"Email trường {domain_of(record.email)}", user.id)
    db.commit()
    return {"account_status": ACCOUNT_VERIFIED}


# ---------------------------------------------------------------- colleagues confirm
class ColleagueRequest(BaseModel):
    id: int
    name: str
    school_name: str
    department: str
    subjects: str
    vouches: int
    vouches_required: int
    vouched_by_me: bool
    created_at: datetime


def can_vouch(db: Session, voucher: User) -> TeacherProfile | None:
    """A verified teacher with a recorded school may confirm colleagues of that school."""
    if voucher.role != "teacher" or not is_verified(voucher):
        return None
    profile = profile_of(db, voucher.id)
    return profile if profile and normalise_school(profile.school_name) else None


@router.get("/colleagues", response_model=list[ColleagueRequest])
def colleague_requests(db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    expire_stale_requests(db)
    own = can_vouch(db, user)
    if own is None and not is_administrator(user):
        return []
    pending = db.query(User).filter(User.role == "teacher", User.account_status == ACCOUNT_PENDING).order_by(User.created_at).all()
    profiles = {item.user_id: item for item in db.query(TeacherProfile).filter(TeacherProfile.user_id.in_([item.id for item in pending]))}
    rows = []
    for account in pending:
        profile = profiles.get(account.id)
        if profile is None or (own is not None and normalise_school(profile.school_name) != normalise_school(own.school_name)):
            continue
        vouchers = {item.voucher_id for item in db.query(TeacherVouch).filter(TeacherVouch.teacher_id == account.id)}
        rows.append(
            ColleagueRequest(
                id=account.id,
                name=account.full_name or account.username,
                school_name=profile.school_name,
                department=profile.department,
                subjects=profile.subjects,
                vouches=len(vouchers),
                vouches_required=settings.teacher_vouches_required,
                vouched_by_me=user.id in vouchers,
                created_at=account.created_at,
            )
        )
    return rows


@router.post("/colleagues/{teacher_id}/vouch")
def vouch_for_colleague(teacher_id: int, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    own = can_vouch(db, user)
    if own is None:
        raise HTTPException(status_code=403, detail="Chỉ giáo viên đã xác minh và có thông tin trường mới xác nhận được đồng nghiệp.")
    account = db.query(User).filter(User.id == teacher_id).first()
    profile = profile_of(db, teacher_id) if account else None
    if (
        account is None
        or account.id == user.id
        or account.role != "teacher"
        or account.account_status != ACCOUNT_PENDING
        or profile is None
        or normalise_school(profile.school_name) != normalise_school(own.school_name)
    ):
        raise HTTPException(status_code=404, detail="Không có yêu cầu xác minh nào của đồng nghiệp cùng trường này.")
    if not db.query(TeacherVouch).filter(TeacherVouch.teacher_id == teacher_id, TeacherVouch.voucher_id == user.id).first():
        db.add(TeacherVouch(teacher_id=teacher_id, voucher_id=user.id))
        db.flush()
    voucher_ids = [item.voucher_id for item in db.query(TeacherVouch).filter(TeacherVouch.teacher_id == teacher_id)]
    verified = len(voucher_ids) >= settings.teacher_vouches_required
    if verified:
        names = [item.username for item in db.query(User).filter(User.id.in_(voucher_ids))]
        auto_verify(db, account, "colleague_vouch", "Đồng nghiệp xác nhận: " + ", ".join(sorted(names)), user.id)
    db.commit()
    return {"vouches": len(voucher_ids), "vouches_required": settings.teacher_vouches_required, "verified": verified}


# ---------------------------------------------------------------- school email domains (administrators)
class DomainRequest(BaseModel):
    domain: str = Field(min_length=4, max_length=120)
    school_name: str = Field(min_length=3, max_length=150)


class DomainResponse(BaseModel):
    id: int
    domain: str
    school_name: str

    class Config:
        from_attributes = True


# Addresses anyone can create cannot prove a person works at a school
PUBLIC_DOMAINS = {"gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "live.com", "proton.me", "protonmail.com", "edu.vn", "gov.vn", "com.vn", "vn"}


@router.get("/domains", response_model=list[DomainResponse])
def list_domains(db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    return db.query(SchoolEmailDomain).order_by(SchoolEmailDomain.school_name).all()


@router.post("/domains", response_model=DomainResponse, status_code=status.HTTP_201_CREATED)
def add_domain(payload: DomainRequest, db: Session = Depends(get_db), admin: User = Depends(require_admin_user)):
    domain = payload.domain.strip().lower().lstrip("@")
    if not DOMAIN_PATTERN.match(domain) or domain in PUBLIC_DOMAINS:
        raise HTTPException(status_code=422, detail="Tên miền không hợp lệ hoặc là dịch vụ email công cộng.")
    if db.query(SchoolEmailDomain).filter(SchoolEmailDomain.domain == domain).first():
        raise HTTPException(status_code=409, detail="Tên miền này đã có.")
    item = SchoolEmailDomain(domain=domain, school_name=" ".join(payload.school_name.split()), created_by_id=admin.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/domains/{domain_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_domain(domain_id: int, db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    db.query(SchoolEmailDomain).filter(SchoolEmailDomain.id == domain_id).delete(synchronize_session=False)
    db.commit()
