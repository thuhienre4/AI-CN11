"""Made-up study records for the three sample students of a try-it teacher's class, so that the class report shows
what it can do. One student is ahead, one is on the way with a lesson to review, one has stopped: the cases a
teacher looks for. The records belong to the sample students and are removed with them."""
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from assessment import NEEDS_SUPPORT, SELF_ASSESSMENT_EVENT
from models import LearningEvent, Lesson, LessonProgress, Question, QuizAttempt, QuizResult, User

# (lesson id, percent done, right answers per question, lab or model opened, minutes, days ago).
# No answers: the quick test was not taken.
STUDY = (
    (  # ahead
        (100101, 100, (True, True), 0, 22, 6), (100102, 100, (True, True), 1, 26, 5), (100201, 100, (True, True), 0, 24, 3),
        (100202, 100, (True, True), 2, 35, 1), (100203, 75, (), 1, 12, 0),
    ),
    (  # on the way: one lesson to review
        (100101, 100, (True, True), 0, 18, 6), (100102, 100, (True, False), 1, 20, 4), (100201, 100, (False, True), 0, 16, 2),
        (100202, 70, (False, False), 1, 19, 1),
    ),
    (  # stopped more than a week ago
        (100101, 100, (True, False), 0, 14, 12), (100102, 45, (), 1, 9, 10), (100201, 20, (False, False), 0, 6, 9),
        (100202, 20, (False, False), 0, 5, 9),
    ),
)
# (student, lesson id, objective, note)
UNSURE = (
    (1, 100202, "Phân biệt vị trí hình chiếu bằng và hình chiếu cạnh trên bản vẽ", "Em hay nhầm hình chiếu cạnh đặt bên trái hay bên phải."),
    (2, 100201, "Chọn đúng loại nét vẽ cho cạnh thấy và cạnh khuất", ""),
)


def _event(student: User, lesson_id: int, kind: str, moment: datetime, **more) -> LearningEvent:
    return LearningEvent(user_id=student.id, lesson_id=lesson_id, event_type=kind, occurred_at=moment, created_at=moment, **more)


def _quick_test(db: Session, student: User, lesson_id: int, answers: tuple[bool, ...], moment: datetime) -> float | None:
    questions = db.query(Question).filter(Question.lesson_id == lesson_id).order_by(Question.id).limit(len(answers)).all()
    if not questions:
        return None
    attempt = QuizAttempt(user_id=student.id, lesson_id=lesson_id, status="submitted", started_at=moment, submitted_at=moment, time_spent_seconds=90)
    db.add(attempt)
    db.flush()
    total = earned = right = 0
    for question, correct in zip(questions, answers):
        points = question.points or 1
        # The same first wrong option for everybody: the report names the answer a class confuses most
        chosen = next((option for option in sorted(question.options, key=lambda item: item.id) if bool(option.is_correct) is correct), None)
        db.add(QuizResult(
            user_id=student.id, attempt_id=attempt.id, question_id=question.id, selected_answer=str(chosen.id) if chosen else "",
            is_correct=correct, points_earned=points if correct else 0, time_spent_seconds=45, created_at=moment,
        ))
        total += points
        earned += points if correct else 0
        right += correct
    attempt.total_questions, attempt.correct_answers = len(questions), right
    attempt.total_points, attempt.points_earned = total, earned
    attempt.score_percent = round(100 * earned / total, 2)
    return attempt.score_percent


def fill_sample_class(db: Session, students: list[User], now: datetime | None = None) -> None:
    now = now or datetime.utcnow()
    known = {lesson_id for (lesson_id,) in db.query(Lesson.id).filter(Lesson.id.in_({row[0] for rows in STUDY for row in rows}))}
    for student, rows in zip(students, STUDY):
        for lesson_id, percent, answers, opened, minutes, days in rows:
            if lesson_id not in known:
                continue
            moment = now - timedelta(days=days, minutes=30)
            score = _quick_test(db, student, lesson_id, answers, moment) if answers else None
            tested = score is not None
            db.add(_event(student, lesson_id, "lesson_viewed", moment, duration_seconds=0))
            if opened:
                db.add(_event(student, lesson_id, "simulation_opened", moment))
            if tested:
                db.add(_event(student, lesson_id, "quiz_submitted", moment, score=score))
            if percent >= 100:
                db.add(_event(student, lesson_id, "lesson_completed", moment))
            if percent >= 100:
                state = "completed"
            else:
                state = "needs_review" if tested and score < 60 else "in_progress"
            db.add(LessonProgress(
                user_id=student.id, lesson_id=lesson_id, status=state, progress_percent=percent, view_count=1 + (percent >= 70),
                simulation_count=opened, quiz_attempt_count=1 if tested else 0, best_quiz_score=score or 0, average_quiz_score=score or 0,
                time_spent_seconds=minutes * 60, last_activity_type="lesson_viewed", last_accessed_at=moment,
                completed_at=moment if percent >= 100 else None,
            ))
    for index, lesson_id, objective, note in UNSURE:
        if lesson_id in known and index < len(students):
            db.add(_event(
                students[index], lesson_id, SELF_ASSESSMENT_EVENT, now - timedelta(days=1),
                payload={"ratings": [{"objective": objective, "level": NEEDS_SUPPORT}], "note": note},
            ))
    db.flush()
