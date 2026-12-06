"""Teacher controls for safe AI use: pause the AI for a class during a test, and review answers students flagged."""

from datetime import datetime, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ai_guard import local_day_start
from auth import can_view_student, is_administrator, require_teacher_user, same_school, teacher_class_names
from database import get_db
from models import AIUsage, ChatHistory, ClassAIPause, Lesson, User
from responsible_ai import redact_personal_data

router = APIRouter(prefix="/api/ai-safety", tags=["Responsible AI"])

FLAGGED = ("incorrect", "inappropriate")


# ---------------------------------------------------------------- exam mode
class PauseRequest(BaseModel):
    class_name: str = Field(min_length=1, max_length=50)
    minutes: int = Field(ge=5, le=240)
    reason: str = Field(default="Kiểm tra", max_length=200)


class ClassPauseState(BaseModel):
    class_name: str
    paused_until: datetime | None = None
    reason: str = ""


def school_pauses(user: User):
    """Exam mode works on the classes of the user's own school, administrators included."""
    return same_school(ClassAIPause.school_id, user.school_id)


def managed_classes(db: Session, user: User) -> list[str]:
    if is_administrator(user):
        rows = db.query(User.student_class).filter(
            User.role == "student", User.student_class != "", same_school(User.school_id, user.school_id)
        )
        names = {value.strip() for (value,) in rows if value and value.strip()}
        return sorted(names | {pause.class_name for pause in db.query(ClassAIPause).filter(school_pauses(user))})
    return sorted(teacher_class_names(user))


def ensure_manages(db: Session, user: User, class_name: str) -> None:
    if not is_administrator(user) and class_name not in teacher_class_names(user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Bạn không phụ trách lớp này.")


@router.get("/exam-mode", response_model=list[ClassPauseState])
def list_exam_mode(db: Session = Depends(get_db), user: User = Depends(require_teacher_user)):
    now = datetime.utcnow()
    pauses = {pause.class_name: pause for pause in db.query(ClassAIPause).filter(ClassAIPause.paused_until > now, school_pauses(user))}
    return [
        ClassPauseState(
            class_name=name,
            paused_until=pauses[name].paused_until if name in pauses else None,
            reason=pauses[name].reason if name in pauses else "",
        )
        for name in managed_classes(db, user)
    ]


@router.post("/exam-mode", response_model=ClassPauseState)
def start_exam_mode(payload: PauseRequest, db: Session = Depends(get_db), user: User = Depends(require_teacher_user)):
    class_name = payload.class_name.strip()
    ensure_manages(db, user, class_name)
    until = datetime.utcnow() + timedelta(minutes=payload.minutes)
    pause = db.query(ClassAIPause).filter(ClassAIPause.class_name == class_name, school_pauses(user)).first()
    if pause is None:
        pause = ClassAIPause(school_id=user.school_id, class_name=class_name, paused_until=until, created_by_id=user.id)
        db.add(pause)
    pause.paused_until = until
    pause.reason = payload.reason.strip() or "Kiểm tra"
    pause.created_by_id = user.id
    db.commit()
    return ClassPauseState(class_name=class_name, paused_until=until, reason=pause.reason)


@router.delete("/exam-mode/{class_name}", status_code=status.HTTP_204_NO_CONTENT)
def end_exam_mode(class_name: str, db: Session = Depends(get_db), user: User = Depends(require_teacher_user)):
    ensure_manages(db, user, class_name)
    db.query(ClassAIPause).filter(ClassAIPause.class_name == class_name, school_pauses(user)).delete(synchronize_session=False)
    db.commit()


# ---------------------------------------------------------------- review of flagged answers
class FlaggedAnswer(BaseModel):
    id: int
    student: str
    student_class: str
    lesson_title: str | None = None
    question: str
    answer: str
    response_mode: str
    help_level: str | None = None
    rating: str
    student_note: str | None = None
    review_status: str
    review_note: str | None = None
    reviewed_by: str | None = None
    created_at: datetime
    reviewed_at: datetime | None = None


class ReviewDecision(BaseModel):
    verdict: Literal["wrong", "ok"]
    note: str = Field(default="", max_length=1000)


def visible_flags(db: Session, user: User):
    rows = db.query(ChatHistory).filter(ChatHistory.feedback.in_(FLAGGED)).order_by(ChatHistory.created_at.desc()).limit(500).all()
    students = {item.id: item for item in db.query(User).filter(User.id.in_({row.user_id for row in rows}))}
    return [(row, students[row.user_id]) for row in rows if row.user_id in students and can_view_student(user, students[row.user_id])]


@router.get("/flagged", response_model=list[FlaggedAnswer])
def list_flagged(
    state: Literal["open", "done", "all"] = "open",
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher_user),
):
    """Answers students marked wrong or unsuitable, from the students this account may see."""
    pairs = visible_flags(db, user)
    if state == "open":
        pairs = [(row, student) for row, student in pairs if (row.review_status or "open") == "open"]
    elif state == "done":
        pairs = [(row, student) for row, student in pairs if row.review_status in ("wrong", "ok")]
    lessons = {item.id: item.title for item in db.query(Lesson).filter(Lesson.id.in_({row.lesson_id for row, _ in pairs if row.lesson_id}))}
    reviewers = {item.id: item.username for item in db.query(User).filter(User.id.in_({row.reviewed_by_id for row, _ in pairs if row.reviewed_by_id}))}
    return [
        FlaggedAnswer(
            id=row.id,
            student=student.full_name or student.username,
            student_class=student.student_class or "",
            lesson_title=lessons.get(row.lesson_id),
            question=row.user_message,
            answer=row.ai_response or "",
            response_mode=row.response_mode or "",
            help_level=row.help_level,
            rating=row.feedback,
            student_note=row.feedback_note,
            review_status=row.review_status or "open",
            review_note=row.review_note,
            reviewed_by=reviewers.get(row.reviewed_by_id),
            created_at=row.created_at,
            reviewed_at=row.reviewed_at,
        )
        for row, student in pairs
    ]


@router.post("/flagged/{message_id}/review", status_code=status.HTTP_204_NO_CONTENT)
def review_flagged(
    message_id: int,
    decision: ReviewDecision,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher_user),
):
    row = db.query(ChatHistory).filter(ChatHistory.id == message_id, ChatHistory.feedback.in_(FLAGGED)).first()
    student = db.query(User).filter(User.id == row.user_id).first() if row else None
    if row is None or student is None or not can_view_student(user, student):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy câu trả lời bị báo.")
    if decision.verdict == "wrong" and not decision.note.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy ghi kiến thức đúng để học sinh và các giáo viên khác tham khảo.",
        )
    row.review_status = decision.verdict
    row.review_note = redact_personal_data(decision.note.strip()).text or None
    row.reviewed_by_id = user.id
    row.reviewed_at = datetime.utcnow()
    db.commit()


# ---------------------------------------------------------------- usage summary (counts only, no message text)
@router.get("/usage")
def usage_summary(db: Session = Depends(get_db), user: User = Depends(require_teacher_user)):
    """Today's AI use, for administrators across the school and for a teacher across the classes they teach."""
    query = db.query(AIUsage.outcome, AIUsage.user_id).filter(AIUsage.created_at >= local_day_start())
    rows = query.all()
    if not is_administrator(user):
        students = {item.id: item for item in db.query(User).filter(User.id.in_({user_id for _, user_id in rows}))}
        rows = [(outcome, user_id) for outcome, user_id in rows if user_id in students and can_view_student(user, students[user_id])]
    counts: dict[str, int] = {}
    for outcome, _ in rows:
        counts[outcome] = counts.get(outcome, 0) + 1
    return {"since": local_day_start().isoformat() + "Z", "people": len({user_id for _, user_id in rows}), "outcomes": counts}
