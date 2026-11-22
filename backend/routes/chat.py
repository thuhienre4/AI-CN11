from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Literal

from pydantic import BaseModel, Field

from auth import ensure_student_scope, get_authenticated_user
from database import get_db
from models import ChatHistory, LearningEvent, Lesson, LessonProgress, QuizResult, User
from schemas import ChatMessageResponse, ChatMessageCreate
from ai_tutor import (
    LESSON_CONTEXT_FIELDS,
    PROGRESS_CONTEXT_FIELDS,
    USER_CONTEXT_FIELDS,
    AITutorError,
    detached_copy,
    generate_ai_tutor_reply,
    generate_reply_from_thread,
)
from config import settings
from responsible_ai import (
    AI_DISCLOSURE,
    CRISIS_REPLY,
    POLICY_VERSION,
    needs_human_support,
    redact_personal_data,
)

router = APIRouter(prefix="/api", tags=["Chat"])


def ensure_user_scope(db: Session, target_user_id: int, current_user: User) -> None:
    ensure_student_scope(db, target_user_id, current_user, "You can only access your own chat data.")


def build_tutor_reply(message: str, lesson: Lesson | None = None) -> str:
    text = (message or "").strip().lower()
    lesson_hint = f' trong bài "{lesson.title}"' if lesson else ""

    if not text:
        return "Em hãy nhập câu hỏi về bài học, mô phỏng, bài kiểm tra hoặc quy trình thiết kế."
    if any(keyword in text for keyword in ["4 kỳ", "bốn kỳ", "4 stroke", "piston", "trục khuỷu", "xupap", "động cơ"]):
        return (
            "Động cơ bốn kỳ làm việc theo thứ tự: nạp, nén, cháy–giãn nở và thải. "
            "Em hãy quan sát hướng chuyển động của piston, trạng thái các xupap và kỳ sinh công. "
            "Ở kỳ cháy–giãn nở, khí cháy đẩy piston đi xuống và làm quay trục khuỷu."
        )
    if any(keyword in text for keyword in ["quiz", "kiểm tra", "ôn tập", "sai", "điểm"]):
        return (
            "Trước tiên em hãy ôn lại khái niệm liên quan và xác định vì sao từng phương án sai chưa phù hợp. "
            "Sau đó làm lại bài kiểm tra và so sánh kết quả mới với điểm tốt nhất trước đó."
        )
    if any(keyword in text for keyword in ["thiết kế", "cad", "bản vẽ", "hình chiếu", "hệ thống"]):
        return (
            "Em có thể dùng quy trình thiết kế kỹ thuật: xác định vấn đề và ràng buộc; đề xuất phương án; "
            "chọn giải pháp; tạo mẫu hoặc mô phỏng; thử nghiệm theo tiêu chí; sau đó cải tiến."
        )
    return (
        f"Trợ lý có thể hỗ trợ em{lesson_hint}. Hãy chia nội dung thành: khái niệm, bộ phận chính, "
        "nguyên lí hoạt động, ví dụ thực tế và lỗi thường gặp. Em muốn tìm hiểu phần nào trước?"
    )


def update_assistant_progress(
    db: Session,
    user_id: int,
    lesson_id: int | None,
    question: str,
    client_event_id: str | None = None,
) -> None:
    if client_event_id and db.query(LearningEvent).filter(
        LearningEvent.user_id == user_id,
        LearningEvent.client_event_id == client_event_id,
    ).first():
        return
    event = LearningEvent(
        user_id=user_id,
        lesson_id=lesson_id,
        client_event_id=client_event_id,
        event_type="assistant_question",
        duration_seconds=45,
        payload={"question": question[:500]},
    )
    db.add(event)

    if lesson_id is None:
        return

    progress = (
        db.query(LessonProgress)
        .filter(LessonProgress.user_id == user_id, LessonProgress.lesson_id == lesson_id)
        .first()
    )
    if not progress:
        progress = LessonProgress(user_id=user_id, lesson_id=lesson_id)
        db.add(progress)
        db.flush()

    progress.assistant_question_count += 1
    progress.time_spent_seconds += 45
    progress.progress_percent = max(progress.progress_percent, 60)
    progress.status = "in_progress" if progress.progress_percent < 100 else "completed"
    progress.last_activity_type = "assistant_question"
    progress.last_accessed_at = datetime.utcnow()


@router.post("/chat/message", response_model=ChatMessageResponse, status_code=status.HTTP_201_CREATED)
def create_chat_message(
    user_id: int,
    message_data: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Create a new chat message."""
    ensure_user_scope(db, user_id, current_user)
    # Verify user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    lesson = None
    if message_data.lesson_id is not None:
        lesson = db.query(Lesson).filter(Lesson.id == message_data.lesson_id).first()
        if not lesson:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lesson not found",
            )

    progress = None
    if lesson is not None:
        progress = (
            db.query(LessonProgress)
            .filter(LessonProgress.user_id == user_id, LessonProgress.lesson_id == lesson.id)
            .first()
        )
    history_query = db.query(ChatHistory).filter(ChatHistory.user_id == user_id)
    if message_data.session_id:
        history_query = history_query.filter(ChatHistory.session_id == message_data.session_id)
    recent_history = list(reversed(history_query.order_by(ChatHistory.created_at.desc()).limit(6).all()))

    lesson_context = detached_copy(lesson, *LESSON_CONTEXT_FIELDS)
    user_context = detached_copy(user, *USER_CONTEXT_FIELDS)
    progress_context = detached_copy(progress, *PROGRESS_CONTEXT_FIELDS)
    history_context = [detached_copy(item, "user_message", "ai_response") for item in recent_history]
    db.rollback()  # the provider can take seconds; do not hold a connection for it

    # Data minimisation: contact details and ID numbers never reach the provider or the database.
    redaction = redact_personal_data(message_data.user_message)
    question = redaction.text

    response_mode = "gemini"
    if needs_human_support(question):
        # A student in distress needs a person, not a lesson: skip the provider entirely.
        response_mode = "safety"
        ai_response = CRISIS_REPLY
    else:
        try:
            ai_response = generate_reply_from_thread(
                generate_ai_tutor_reply,
                question,
                lesson=lesson_context,
                user=user_context,
                progress=progress_context,
                history=history_context,
            )
        except AITutorError:
            response_mode = "fallback"
            ai_response = build_tutor_reply(question, lesson_context)
    chat_message = ChatHistory(
        user_id=user_id,
        lesson_id=message_data.lesson_id,
        session_id=message_data.session_id,
        user_message=question,
        ai_response=ai_response,
        response_mode=response_mode,
    )
    db.add(chat_message)
    update_assistant_progress(
        db,
        user_id,
        message_data.lesson_id,
        question,
        message_data.client_event_id,
    )
    db.commit()
    db.refresh(chat_message)

    chat_message.privacy_redacted = redaction.redacted
    return chat_message


@router.get("/chat/status")
def get_chat_status(current_user: User = Depends(get_authenticated_user)):
    """Report whether the real AI provider is configured without exposing secrets."""
    return {
        "enabled": settings.enable_chatbot,
        "provider": settings.ai_provider,
        "model": settings.ai_model,
        "configured": bool(settings.ai_api_key),
        "fallback_available": True,
        "policy_version": POLICY_VERSION,
        "disclosure": AI_DISCLOSURE,
    }


class ChatFeedback(BaseModel):
    rating: Literal["helpful", "incorrect", "inappropriate"]
    note: str | None = Field(default=None, max_length=500)


@router.post("/chat/message/{message_id}/feedback", response_model=ChatMessageResponse)
def give_chat_feedback(
    message_id: int,
    feedback: ChatFeedback,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Let a learner flag a wrong or inappropriate AI answer so a teacher can review it."""
    message = db.query(ChatHistory).filter(ChatHistory.id == message_id).first()
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    ensure_user_scope(db, message.user_id, current_user)
    message.feedback = feedback.rating
    message.feedback_note = redact_personal_data(feedback.note).text if feedback.note else None
    db.commit()
    db.refresh(message)
    return message


@router.delete("/chat/history/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat_history(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Right to erasure: remove every conversation the learner had with the AI."""
    ensure_user_scope(db, user_id, current_user)
    db.query(ChatHistory).filter(ChatHistory.user_id == user_id).delete(synchronize_session=False)
    db.commit()


@router.get("/chat/history/{user_id}", response_model=List[ChatMessageResponse])
def get_chat_history(
    user_id: int,
    lesson_id: int = None,
    session_id: str | None = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Get chat history for a user."""
    ensure_user_scope(db, user_id, current_user)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    query = db.query(ChatHistory).filter(ChatHistory.user_id == user_id)

    if lesson_id:
        query = query.filter(ChatHistory.lesson_id == lesson_id)
    if session_id:
        query = query.filter(ChatHistory.session_id == session_id)

    messages = query.order_by(ChatHistory.created_at.desc()).offset(skip).limit(limit).all()
    return messages


@router.get("/chat/message/{message_id}", response_model=ChatMessageResponse)
def get_chat_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Get a specific chat message."""
    message = db.query(ChatHistory).filter(ChatHistory.id == message_id).first()
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )
    ensure_user_scope(db, message.user_id, current_user)
    return message


@router.put("/chat/message/{message_id}", response_model=ChatMessageResponse)
def update_chat_message(
    message_id: int,
    message_data: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Update a chat message (e.g., add AI response)."""
    message = db.query(ChatHistory).filter(ChatHistory.id == message_id).first()
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )
    ensure_user_scope(db, message.user_id, current_user)

    if hasattr(message_data, "ai_response"):
        message.ai_response = message_data.ai_response

    db.commit()
    db.refresh(message)
    return message


@router.delete("/chat/message/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    """Delete a chat message."""
    message = db.query(ChatHistory).filter(ChatHistory.id == message_id).first()
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )
    ensure_user_scope(db, message.user_id, current_user)
    db.delete(message)
    db.commit()
