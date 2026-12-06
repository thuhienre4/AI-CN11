"""Notifications for the teachers of a student's class and the school's administrators."""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from auth import ACCOUNT_VERIFIED, confirmed_class, teacher_class_names
from models import Notification, User

KEEP_DAYS = 60
SUPPORT_QUIET_HOURS = 6


def recipients_for(db: Session, class_name: str, school_id: int | None = None) -> list[User]:
    """Verified teachers of the school assigned to the class, and every verified administrator."""
    staff = (
        db.query(User)
        .filter(User.role.in_(["teacher", "admin", "moderator"]), User.account_status == ACCOUNT_VERIFIED, User.is_active.is_(True))
        .all()
    )
    return [
        user for user in staff
        if user.role in ("admin", "moderator")
        or (class_name and user.school_id == school_id and class_name in teacher_class_names(user))
    ]


def student_label(student: User, class_name: str) -> str:
    name = student.full_name or student.username
    return f"{name} ({class_name})" if class_name else name


def notify_about_student(
    db: Session, student: User, kind: str, title: str, body: str, link: str = "", class_name: str | None = None
) -> int:
    """Add one notification per recipient; the caller commits. Returns how many were added."""
    target_class = class_name if class_name is not None else (student.student_class or "").strip()
    count = 0
    for recipient in recipients_for(db, target_class, student.school_id):
        if recipient.id == student.id:
            continue
        db.add(Notification(recipient_id=recipient.id, student_id=student.id, kind=kind, title=title, body=body, link=link))
        count += 1
    return count


def notify_support_needed(db: Session, student: User) -> int:
    """A student whose message to the AI suggests they need a person. Never the message itself; at most once
    per student in a few hours so a conversation does not flood the staff."""
    since = datetime.utcnow() - timedelta(hours=SUPPORT_QUIET_HOURS)
    recent = (
        db.query(Notification)
        .filter(Notification.student_id == student.id, Notification.kind == "support", Notification.created_at >= since)
        .first()
    )
    if recent:
        return 0
    class_name = confirmed_class(student) or (student.student_class or "").strip()
    who = student_label(student, class_name)
    return notify_about_student(
        db,
        student,
        "support",
        f"Học sinh có thể cần hỗ trợ: {who}",
        "Tin nhắn của em gửi trợ lý AI có dấu hiệu buồn bã hoặc bị bắt nạt. AI đã hướng dẫn em tìm người lớn tin cậy "
        "và gọi Tổng đài 111. Hãy trò chuyện trực tiếp với em sớm. Nội dung tin nhắn không được hiển thị.",
        class_name=class_name,
    )


def purge_old(db: Session) -> None:
    db.query(Notification).filter(Notification.created_at < datetime.utcnow() - timedelta(days=KEEP_DAYS)).delete(
        synchronize_session=False
    )
