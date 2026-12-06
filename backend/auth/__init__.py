from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from config import settings
from database import get_db
from models import User
from schemas import TokenData

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

ACCOUNT_PENDING = "pending"
ACCOUNT_VERIFIED = "verified"
ACCOUNT_REJECTED = "rejected"


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.access_token_expire_minutes)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


def token_for(user: User, expires_delta: Optional[timedelta] = None) -> str:
    """A token that stops working once the account's token_version moves on."""
    return create_access_token({"sub": user.username, "ver": user.token_version or 0}, expires_delta)


def decode_token(token: str) -> Optional[TokenData]:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        username: str = payload.get("sub")
        if username is None:
            return None
        version = payload.get("ver", 0)
        return TokenData(username=username, version=version if isinstance(version, int) else -1)
    except JWTError:
        return None


def user_for_token(db: Session, token: str | None) -> Optional[User]:
    """The active, not rejected account a token belongs to, or None. Used by every request and socket."""
    token_data = decode_token(token or "")
    if token_data is None:
        return None
    user = db.query(User).filter(User.username == token_data.username).first()
    if not user or not user.is_active or user.account_status == ACCOUNT_REJECTED:
        return None
    if token_data.version != (user.token_version or 0):
        return None
    return user


def get_authenticated_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication is required.",
        )

    token = authorization.split(" ", 1)[1].strip()
    if decode_token(token) is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The login session is invalid or expired.",
        )

    user = user_for_token(db, token)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No active account was found for this token.",
        )
    return user


def is_verified(user: User) -> bool:
    return user.account_status == ACCOUNT_VERIFIED


def is_administrator(user: User) -> bool:
    return user.role in {"admin", "moderator"}


def can_manage_content(user: User) -> bool:
    """A teacher holds teacher rights only once an administrator has verified the account."""
    return is_administrator(user) or (user.role == "teacher" and is_verified(user))


def can_draft_as_teacher(user: User) -> bool:
    """Teaching drafts (lesson plans, tests, rubrics) are open to a teacher whose verification is pending."""
    return user.role == "teacher" and user.account_status in {ACCOUNT_VERIFIED, ACCOUNT_PENDING}


def teacher_class_names(user: User) -> set[str]:
    """Classes a verified teacher is assigned to; ``student_class`` holds them comma-separated."""
    if not is_verified(user):
        return set()
    return {name.strip() for name in (user.student_class or "").split(",") if name.strip()}


def confirmed_class(student: User) -> str:
    """The student's class, once a teacher has confirmed the student belongs to it."""
    return (student.student_class or "").strip() if is_verified(student) else ""


def same_school(column, school_id):
    """SQL condition: the row belongs to this school (rows without a school match accounts without one)."""
    return column.is_(None) if school_id is None else column == school_id


def school_scope(column, viewer: User):
    """SQL condition for what a viewer may see by school: their own school; an administrator who belongs to
    no school looks after the whole system and sees every school."""
    if is_administrator(viewer) and viewer.school_id is None:
        return column.isnot(None) | column.is_(None)
    return same_school(column, viewer.school_id)


def class_key(school_id, class_name: str) -> str:
    """A class is its name inside a school: 11A1 of two schools are two classes."""
    return f"{school_id or 0}|{(class_name or '').strip()}"


def teacher_class_keys(user: User) -> set[str]:
    return {class_key(user.school_id, name) for name in teacher_class_names(user)}


def confirmed_class_key(student: User) -> str:
    name = confirmed_class(student)
    return class_key(student.school_id, name) if name else ""


def can_view_student(viewer: User, student: User) -> bool:
    if viewer.id == student.id or is_administrator(viewer):
        return True
    return (
        viewer.role == "teacher"
        and student.role == "student"
        and viewer.school_id == student.school_id
        and confirmed_class(student) in teacher_class_names(viewer)
    )


def ensure_student_scope(db: Session, target_user_id: int, current_user: User, detail: str) -> None:
    """Allow the owner, an administrator, or a teacher assigned to the student's class."""
    if current_user.id == target_user_id or is_administrator(current_user):
        return
    student = db.query(User).filter(User.id == target_user_id).first()
    if student is None or not can_view_student(current_user, student):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=detail)


def require_teacher_user(user: User = Depends(get_authenticated_user)) -> User:
    if not can_manage_content(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teacher or admin accounts can perform this action.",
        )
    return user


def require_admin_user(user: User = Depends(get_authenticated_user)) -> User:
    if not is_administrator(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can perform this action.",
        )
    return user


def require_user_access(target_user_id: int, user: User = Depends(get_authenticated_user)) -> User:
    if user.id == target_user_id or can_manage_content(user):
        return user
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You can only access your own learning data.",
    )
