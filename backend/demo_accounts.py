"""Try-it accounts for visitors who have not signed up.

Every visitor gets an account of their own, never a shared one: the people trying the site are mostly
secondary-school students, and what one of them types must never be shown to the next visitor. The accounts
are marked by an address on a reserved domain that cannot receive mail, live for a few hours and are then
removed. They cannot upload files and get a small AI allowance.
"""
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from auth import ACCOUNT_VERIFIED, hash_password
from demo_class import fill_sample_class
from models import School, User

# RFC 2606 reserves .example: an address there can never belong to a real person
DEMO_EMAIL_DOMAIN = "@dungthu.example"
DEMO_SCHOOL_NAME = "Trường minh họa (dùng thử)"
DEMO_SESSION = timedelta(hours=2)
DEMO_LIFETIME = timedelta(hours=6)
DEMO_AI_DAILY_LIMIT = 5
SAMPLE_STUDENTS = ("Nguyễn Minh An", "Trần Bảo Ngọc", "Lê Gia Huy")

_STARTS_PER_HOUR = 6
_recent_starts: dict[str, deque] = defaultdict(deque)


def is_demo(user: User | None) -> bool:
    return bool(user and (user.email or "").lower().endswith(DEMO_EMAIL_DOMAIN))


def is_demo_email(email: str | None) -> bool:
    return (email or "").strip().lower().endswith(DEMO_EMAIL_DOMAIN)


def start_allowed(address: str, now: float | None = None) -> bool:
    """A few try-it accounts an hour from one address, so a script cannot fill the database."""
    now = time.monotonic() if now is None else now
    starts = _recent_starts[address]
    while starts and now - starts[0] > 3600:
        starts.popleft()
    if len(starts) >= _STARTS_PER_HOUR:
        return False
    starts.append(now)
    return True


def forget_starts() -> None:
    _recent_starts.clear()


def _demo_school(db: Session) -> School:
    school = db.query(School).filter(School.name == DEMO_SCHOOL_NAME).first()
    if school is None:
        from migrations import SCHOOL_CODE_ALPHABET

        code = "".join(secrets.choice(SCHOOL_CODE_ALPHABET) for _ in range(8))
        school = School(name=DEMO_SCHOOL_NAME, code=code)
        db.add(school)
        db.flush()
    return school


def _new_account(db: Session, *, role: str, full_name: str, student_class: str, school_id: int) -> User:
    tag = secrets.token_hex(4)
    user = User(
        username=f"dungthu-{tag}",
        email=f"dungthu-{tag}{DEMO_EMAIL_DOMAIN}",
        # Nobody knows this password: the account is reached only through the token handed out once
        password_hash=hash_password(secrets.token_urlsafe(24)),
        full_name=full_name,
        role=role,
        student_class=student_class,
        school_id=school_id,
        account_status=ACCOUNT_VERIFIED,
        is_active=True,
    )
    db.add(user)
    db.flush()
    return user


def create_demo_account(db: Session, role: str) -> User:
    """A fresh student, or a teacher with a class of three sample students, in the demonstration school.
    Each one has a class name of its own, so two visitors never see each other."""
    school = _demo_school(db)
    class_name = f"DT-{secrets.token_hex(3).upper()}"
    if role == "teacher":
        teacher = _new_account(db, role="teacher", full_name="Giáo viên dùng thử", student_class=class_name, school_id=school.id)
        students = [
            _new_account(db, role="student", full_name=name, student_class=class_name, school_id=school.id) for name in SAMPLE_STUDENTS
        ]
        fill_sample_class(db, students)
        return teacher
    return _new_account(db, role="student", full_name="Học sinh dùng thử", student_class=class_name, school_id=school.id)


def expired_demo_accounts(db: Session, now: datetime | None = None) -> list[User]:
    cutoff = (now or datetime.utcnow()) - DEMO_LIFETIME
    return (
        db.query(User)
        .filter(User.email.like(f"%{DEMO_EMAIL_DOMAIN}"), User.created_at < cutoff, User.is_active.is_(True))
        .all()
    )
