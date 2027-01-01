"""Two lasting accounts for the judges of a competition: one student, one teacher.

Visitors get a try-it account that is removed after a few hours and allows five AI questions a day. A judge needs
to come back another day and to ask more, so the host can set ENGINE_LAB_JUDGE_PASSWORD: the server then keeps
the accounts `judge-student` and `judge-teacher` with that password, in the demonstration school. Without the
variable the accounts do not exist, or are switched off if they did. The password lives only in the settings of
the host, never in the code. Everybody on the jury shares these accounts, so nobody can change their password,
close them, sign the others out or upload files.
"""
import logging
from datetime import datetime, timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from auth import ACCOUNT_VERIFIED, hash_password, verify_password
from config import settings
from database import SessionLocal
from demo_accounts import SAMPLE_STUDENTS, demo_school
from demo_class import fill_sample_class
from models import User

logger = logging.getLogger("enginelab")

# RFC 2606 reserves .example: an address there can never belong to a real person
JUDGE_EMAIL_DOMAIN = "@giamkhao.example"
JUDGE_NAMES = {"judge-student": ("student", "Judge (student)"), "judge-teacher": ("teacher", "Judge (teacher)")}
JUDGE_CLASS = "GK-2027"
JUDGE_SESSION = timedelta(hours=24)
MIN_PASSWORD_LENGTH = 12
# The sample records are dated "yesterday", "ten days ago": they are written again once they have aged
SAMPLE_AGE = timedelta(hours=20)


def is_judge(user: User | None) -> bool:
    return bool(user and (user.email or "").lower().endswith(JUDGE_EMAIL_DOMAIN))


def is_judge_name(username: str | None, email: str | None) -> bool:
    return (username or "").strip().lower().startswith("judge-") or (email or "").strip().lower().endswith(JUDGE_EMAIL_DOMAIN)


ENGLISH_NOTE = """
NGƯỜI HỎI LÀ GIÁM KHẢO CUỘC THI, có thể không biết tiếng Việt: nếu câu hỏi viết bằng tiếng Anh thì trả lời bằng tiếng Anh đơn giản, kèm thuật ngữ tiếng Việt trong ngoặc. Các quy tắc khác giữ nguyên.
"""


def judge_note(user: User | None) -> str:
    """The tutor always answers students in Vietnamese; only a judge gets English for an English question."""
    return ENGLISH_NOTE if is_judge(user) else ""


def refuse_for_judge(user: User) -> None:
    if is_judge(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tài khoản giám khảo dùng chung nên không làm được việc này. (Not available on the shared judge account.)",
        )


def ensure_judge_accounts(session_factory=SessionLocal, config=settings) -> str:
    """Returns what happened: 'off', 'refused' or 'ready'."""
    password = (config.judge_password or "").strip()
    with session_factory() as db:
        if len(password) < MIN_PASSWORD_LENGTH:
            switched_off = (
                db.query(User)
                .filter(User.username.in_(JUDGE_NAMES), User.email.like(f"%{JUDGE_EMAIL_DOMAIN}"))
                .update({"is_active": False}, synchronize_session=False)
            )
            db.commit()
            if password:
                logger.warning("Judge accounts are off: the password must have at least %s characters.", MIN_PASSWORD_LENGTH)
                return "refused"
            if switched_off:
                logger.warning("Judge accounts are off: ENGINE_LAB_JUDGE_PASSWORD is not set.")
            return "off"

        school = demo_school(db)
        for username, (role, full_name) in JUDGE_NAMES.items():
            user = db.query(User).filter(User.username == username).first()
            if user is None:
                user = User(username=username, email=f"{username}{JUDGE_EMAIL_DOMAIN}", password_hash=hash_password(password))
                db.add(user)
            elif not is_judge(user):
                logger.warning("Judge account skipped: %s belongs to somebody else.", username)
                continue
            elif not verify_password(password, user.password_hash):
                user.password_hash = hash_password(password)
                user.token_version = (user.token_version or 0) + 1  # a new password signs the old guests out
            user.role, user.full_name, user.student_class, user.school_id = role, full_name, JUDGE_CLASS, school.id
            user.account_status, user.is_active = ACCOUNT_VERIFIED, True
        db.commit()
    return "ready"


def prepare_judge_class(db: Session, user: User, erase_student, now: datetime | None = None) -> None:
    """Called when a judge signs in: the class is the judges' own, with three sample students whose records are
    recent, whatever day it is."""
    if user.student_class != JUDGE_CLASS:
        db.query(User).filter(User.id == user.id).update({"student_class": JUDGE_CLASS}, synchronize_session=False)
    samples = (
        db.query(User)
        .filter(User.email.like(f"judge-sample-%{JUDGE_EMAIL_DOMAIN}"), User.role == "student")
        .all()
    )
    now = now or datetime.utcnow()
    if len(samples) == len(SAMPLE_STUDENTS) and all(item.created_at > now - SAMPLE_AGE for item in samples):
        db.commit()
        return
    for item in samples:
        erase_student(db, item)
    students = []
    for number, name in enumerate(SAMPLE_STUDENTS, start=1):
        student = User(
            username=f"judge-sample-{number}", email=f"judge-sample-{number}{JUDGE_EMAIL_DOMAIN}",
            password_hash="!",  # no password opens a sample student
            full_name=name, role="student", student_class=JUDGE_CLASS, school_id=user.school_id,
            account_status=ACCOUNT_VERIFIED, is_active=True, created_at=now,
        )
        db.add(student)
        students.append(student)
    db.flush()
    fill_sample_class(db, students)
    db.commit()
