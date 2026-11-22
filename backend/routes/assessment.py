from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from assessment import OBJECTIVE_LEVELS, SELF_ASSESSMENT_EVENT
from auth import get_authenticated_user
from database import get_db
from models import LearningEvent, Lesson, User
from responsible_ai import redact_personal_data

router = APIRouter(prefix="/api/assessment", tags=["Assessment"])


class ObjectiveRating(BaseModel):
    objective: str = Field(..., min_length=1, max_length=300)
    level: int = Field(..., ge=0, le=len(OBJECTIVE_LEVELS) - 1)


class LessonSelfAssessment(BaseModel):
    ratings: list[ObjectiveRating] = Field(..., min_length=1, max_length=8)
    note: str = Field(default="", max_length=1000)


def _latest(db: Session, user_id: int, lesson_id: int) -> LearningEvent | None:
    return (
        db.query(LearningEvent)
        .filter(
            LearningEvent.user_id == user_id,
            LearningEvent.lesson_id == lesson_id,
            LearningEvent.event_type == SELF_ASSESSMENT_EVENT,
        )
        .order_by(LearningEvent.id.desc())
        .first()
    )


def _response(event: LearningEvent | None) -> dict | None:
    if event is None:
        return None
    return {**(event.payload or {}), "lesson_id": event.lesson_id, "created_at": event.created_at}


@router.get("/objective-levels")
def objective_levels(current_user: User = Depends(get_authenticated_user)):
    return [{"level": index, "label": label} for index, label in enumerate(OBJECTIVE_LEVELS)]


@router.post("/lessons/{lesson_id}/self-assessment", status_code=status.HTTP_201_CREATED)
def save_self_assessment(
    lesson_id: int,
    data: LessonSelfAssessment,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """A student rates how well they reached each learning objective; a new rating keeps the old ones as history."""
    if not db.query(Lesson.id).filter(Lesson.id == lesson_id).first():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy bài học.")
    event = LearningEvent(
        user_id=current_user.id,
        lesson_id=lesson_id,
        event_type=SELF_ASSESSMENT_EVENT,
        duration_seconds=0,
        payload={
            "ratings": [rating.model_dump() for rating in data.ratings],
            "note": redact_personal_data(data.note.strip()).text,
        },
        occurred_at=datetime.utcnow(),
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return _response(event)


@router.get("/lessons/{lesson_id}/self-assessment")
def get_my_self_assessment(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    return _response(_latest(db, current_user.id, lesson_id))
