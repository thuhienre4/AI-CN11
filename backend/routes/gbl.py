"""Game-based learning trial for a chapter: pre-test, chapter game, post-test, and the teacher's report.

A class is put in the experimental group (plays the game between the two tests) or the control group (takes the
same two tests without the game). Students in a class with no group still use the game but stay out of the
comparison. Tests are graded here from the chapter's question bank, never by the browser.
"""

import csv
import io
from datetime import datetime
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from auth import (
    class_key,
    confirmed_class,
    get_authenticated_user,
    is_administrator,
    require_teacher_user,
    same_school,
    teacher_class_names,
)
from database import get_db
from notifications import notify_about_student, student_label
from gbl_stats import compare_gains, effect_label, normalized_gain, paired_summary
from models import ChapterTestAttempt, Course, GameSession, GblClassGroup, Lesson, Question, User
from routes.insights import _class_students, _csv_cell, _teacher_scope

router = APIRouter(prefix="/api/gbl", tags=["Game-based learning trial"])

MAX_TEST_QUESTIONS = 10
GROUP_LABELS = {"experimental": "Thực nghiệm", "control": "Đối chứng", "open": "Không tham gia so sánh"}


# ---------------------------------------------------------------- helpers
def _course_or_404(db: Session, course_id: int) -> Course:
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy chương học.")
    return course


def _group_for(db: Session, course_id: int, class_name: str | None, school_id: int | None) -> str:
    if not class_name:
        return "open"
    row = db.query(GblClassGroup).filter(GblClassGroup.course_id == course_id,
                                         same_school(GblClassGroup.school_id, school_id),
                                         GblClassGroup.class_name == class_name.strip()).first()
    return row.group if row else "open"


def _test_questions(db: Session, course_id: int) -> list[Question]:
    """Up to ten questions spread evenly over the chapter's lessons, the same set for the pre- and post-test."""
    questions = (
        db.query(Question)
        .join(Lesson, Question.lesson_id == Lesson.id)
        .filter(Lesson.course_id == course_id)
        .order_by(Lesson.order, Lesson.id, Question.id)
        .all()
    )
    questions = [question for question in questions if any(option.is_correct for option in question.options)]
    if len(questions) <= MAX_TEST_QUESTIONS:
        return questions
    step = len(questions) / MAX_TEST_QUESTIONS
    return [questions[int(index * step)] for index in range(MAX_TEST_QUESTIONS)]


def _attempts(db: Session, user_id: int, course_id: int) -> dict[str, ChapterTestAttempt]:
    rows = db.query(ChapterTestAttempt).filter(ChapterTestAttempt.user_id == user_id,
                                               ChapterTestAttempt.course_id == course_id).all()
    return {row.phase: row for row in rows}


def _sessions(db: Session, user_id: int, course_id: int) -> list[GameSession]:
    return db.query(GameSession).filter(GameSession.user_id == user_id, GameSession.course_id == course_id).all()


def _attempt_view(attempt: ChapterTestAttempt | None) -> dict | None:
    if attempt is None:
        return None
    return {"score": attempt.score, "correct": attempt.correct, "total": attempt.total,
            "taken_at": attempt.created_at.isoformat() + "Z" if attempt.created_at else None}


def _next_phase(group: str, attempts: dict, session_count: int) -> str | None:
    if "pre" not in attempts:
        return "pre"
    if "post" not in attempts and (group == "control" or session_count > 0):
        return "post"
    return None


def _session_percent(session: GameSession) -> float:
    return round(100 * session.score / session.max_score, 1) if session.max_score else 0.0


# ---------------------------------------------------------------- student
@router.get("/chapters/{course_id}/status")
def chapter_status(course_id: int, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    _course_or_404(db, course_id)
    if user.role != "student":
        return {"role": "staff", "group": "open", "can_play": True, "next_test": None, "pre": None, "post": None,
                "sessions": 0, "best_game_percent": None}
    group = _group_for(db, course_id, user.student_class, user.school_id)
    attempts = _attempts(db, user.id, course_id)
    sessions = _sessions(db, user.id, course_id)
    return {
        "role": "student",
        "group": group,
        "group_label": GROUP_LABELS[group],
        "pre": _attempt_view(attempts.get("pre")),
        "post": _attempt_view(attempts.get("post")),
        "sessions": len(sessions),
        "best_game_percent": max((_session_percent(item) for item in sessions), default=None),
        "can_play": group != "control" and "pre" in attempts,
        "next_test": _next_phase(group, attempts, len(sessions)),
        "question_count": len(_test_questions(db, course_id)),
    }


@router.get("/chapters/{course_id}/test")
def chapter_test(course_id: int, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    _course_or_404(db, course_id)
    return [
        {
            "id": question.id,
            "text": question.text,
            "options": [{"id": option.id, "text": option.text} for option in sorted(question.options, key=lambda o: o.order)],
        }
        for question in _test_questions(db, course_id)
    ]


class TestSubmission(BaseModel):
    phase: Literal["pre", "post"]
    answers: dict[int, int] = Field(default_factory=dict)  # question id -> option id


@router.post("/chapters/{course_id}/test", status_code=status.HTTP_201_CREATED)
def submit_chapter_test(course_id: int, data: TestSubmission, db: Session = Depends(get_db),
                        user: User = Depends(get_authenticated_user)):
    _course_or_404(db, course_id)
    if user.role != "student":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Bài kiểm tra thử nghiệm dành cho học sinh.")
    group = _group_for(db, course_id, user.student_class, user.school_id)
    expected = _next_phase(group, _attempts(db, user.id, course_id), len(_sessions(db, user.id, course_id)))
    if data.phase != expected:
        detail = ("Em đã làm bài kiểm tra này." if expected is None or data.phase == "pre"
                  else "Hãy chơi trò chơi của chương ít nhất một lượt trước khi làm bài kiểm tra sau.")
        raise HTTPException(status.HTTP_409_CONFLICT, detail)
    questions = _test_questions(db, course_id)
    if not questions:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Chương này chưa có câu hỏi kiểm tra.")
    correct = sum(
        1 for question in questions
        if any(option.is_correct and option.id == data.answers.get(question.id) for option in question.options)
    )
    attempt = ChapterTestAttempt(
        user_id=user.id, course_id=course_id, phase=data.phase, correct=correct, total=len(questions),
        score=round(100 * correct / len(questions), 1),
        answers={str(question.id): data.answers.get(question.id) for question in questions},
    )
    db.add(attempt)
    course_title = db.query(Course.title).filter(Course.id == course_id).scalar() or "chương"
    notify_about_student(
        db, user, "chapter_test", f"Kết quả kiểm tra: {course_title}",
        f"{student_label(user, confirmed_class(user))} vừa làm bài kiểm tra {'đầu' if data.phase == 'pre' else 'cuối'} chương: "
        f"{correct}/{len(questions)} câu đúng ({attempt.score:g} điểm %).",
        "/classroom", class_name=confirmed_class(user),
    )
    try:
        db.commit()
    except IntegrityError:  # a double submit from two tabs
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Em đã làm bài kiểm tra này.")
    db.refresh(attempt)
    return _attempt_view(attempt)


class GameResult(BaseModel):
    score: float = Field(..., ge=0, le=1000)
    max_score: float = Field(..., gt=0, le=1000)
    duration_seconds: int = Field(default=0, ge=0, le=3 * 3600)
    rounds: list[dict] = Field(default_factory=list, max_length=10)


@router.post("/chapters/{course_id}/game-sessions", status_code=status.HTTP_201_CREATED)
def record_game_session(course_id: int, data: GameResult, db: Session = Depends(get_db),
                        user: User = Depends(get_authenticated_user)):
    _course_or_404(db, course_id)
    if data.score > data.max_score:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Điểm vượt quá điểm tối đa.")
    if user.role != "student":
        return {"recorded": False}
    group = _group_for(db, course_id, user.student_class, user.school_id)
    if group == "control":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Lớp em đang ở nhóm đối chứng của chương này.")
    if "pre" not in _attempts(db, user.id, course_id):
        raise HTTPException(status.HTTP_409_CONFLICT, "Hãy làm bài kiểm tra đầu vào trước khi chơi.")
    session = GameSession(user_id=user.id, course_id=course_id, score=data.score, max_score=data.max_score,
                          duration_seconds=data.duration_seconds, rounds=data.rounds[:10])
    db.add(session)
    db.commit()
    return {"recorded": True, "percent": _session_percent(session)}


# ---------------------------------------------------------------- teacher
class GroupAssignment(BaseModel):
    course_id: int
    class_name: str = Field(..., min_length=1, max_length=50)
    group: Literal["experimental", "control", "open"]


@router.put("/groups")
def set_class_group(data: GroupAssignment, db: Session = Depends(get_db), user: User = Depends(require_teacher_user)):
    _course_or_404(db, data.course_id)
    class_name = data.class_name.strip()
    if not is_administrator(user) and class_name not in teacher_class_names(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Lớp này không thuộc phân công của bạn.")
    row = db.query(GblClassGroup).filter(GblClassGroup.course_id == data.course_id,
                                         same_school(GblClassGroup.school_id, user.school_id),
                                         GblClassGroup.class_name == class_name).first()
    if data.group == "open":
        if row:
            db.delete(row)
    elif row:
        row.group, row.set_by, row.updated_at = data.group, user.id, datetime.utcnow()
    else:
        db.add(GblClassGroup(course_id=data.course_id, school_id=user.school_id, class_name=class_name,
                             group=data.group, set_by=user.id))
    db.commit()
    return {"course_id": data.course_id, "class_name": class_name, "group": data.group}


def build_trial_report(db: Session, course_id: int, scope: Optional[set[str]], viewer: User) -> dict:
    course = _course_or_404(db, course_id)
    students = _class_students(db, scope, viewer)
    ids = [student.id for student in students]
    groups = {
        class_key(row.school_id, row.class_name): row.group
        for row in db.query(GblClassGroup).filter(GblClassGroup.course_id == course_id).all()
    }
    attempts: dict[int, dict] = {}
    sessions: dict[int, list] = {}
    if ids:
        for row in db.query(ChapterTestAttempt).filter(ChapterTestAttempt.course_id == course_id,
                                                       ChapterTestAttempt.user_id.in_(ids)).all():
            attempts.setdefault(row.user_id, {})[row.phase] = row
        for row in db.query(GameSession).filter(GameSession.course_id == course_id, GameSession.user_id.in_(ids)).all():
            sessions.setdefault(row.user_id, []).append(row)

    rows = []
    for student in students:
        own = attempts.get(student.id, {})
        played = sessions.get(student.id, [])
        pre = own["pre"].score if "pre" in own else None
        post = own["post"].score if "post" in own else None
        group = groups.get(class_key(student.school_id, student.student_class), "open")
        rows.append({
            "student_id": student.id,
            "name": student.full_name or student.username,
            "class_name": student.student_class or "",
            "group": group,
            "pre": pre,
            "post": post,
            "gain": round(post - pre, 1) if pre is not None and post is not None else None,
            "normalized_gain": (round(normalized_gain(pre, post), 3)
                                if pre is not None and post is not None and pre < 100 else None),
            "sessions": len(played),
            "best_game_percent": max((_session_percent(item) for item in played), default=None),
            "play_minutes": round(sum(item.duration_seconds or 0 for item in played) / 60, 1),
        })

    def summary(group: str) -> dict:
        members = [row for row in rows if row["group"] == group]
        paired = [(row["pre"], row["post"]) for row in members if row["gain"] is not None]
        result = paired_summary(paired)
        result.update({
            "students": len(members),
            "took_pre": sum(1 for row in members if row["pre"] is not None),
            "took_post": sum(1 for row in members if row["post"] is not None),
            "played": sum(1 for row in members if row["sessions"]),
            "effect": effect_label(result["cohen_d"]),
        })
        return result

    gains = {group: [row["gain"] for row in rows if row["group"] == group and row["gain"] is not None]
             for group in ("experimental", "control")}
    comparison = compare_gains(gains["experimental"], gains["control"])
    if comparison:
        comparison["effect"] = effect_label(comparison["cohen_d"])
    classes = sorted({row["class_name"] for row in rows if row["class_name"]})
    return {
        "course_id": course_id,
        "course_title": course.title,
        "question_count": len(_test_questions(db, course_id)),
        "classes": [{"class_name": name, "group": groups.get(class_key(viewer.school_id, name), "open")} for name in classes],
        "groups": {group: summary(group) for group in ("experimental", "control", "open")},
        "comparison": comparison,
        "students": rows,
    }


@router.get("/report")
def trial_report(course_id: int, class_name: Optional[str] = None, db: Session = Depends(get_db),
                 user: User = Depends(require_teacher_user)):
    report = build_trial_report(db, course_id, _teacher_scope(user, class_name), user)
    if not is_administrator(user):
        known = {item["class_name"] for item in report["classes"]}
        report["classes"] += [{"class_name": name, "group": _group_for(db, course_id, name, user.school_id)}
                              for name in sorted(teacher_class_names(user) - known)]
    return report


@router.get("/report.csv")
def trial_report_csv(course_id: int, class_name: Optional[str] = None, db: Session = Depends(get_db),
                     user: User = Depends(require_teacher_user)):
    """One row per student, ready for SPSS, R or Excel."""
    report = build_trial_report(db, course_id, _teacher_scope(user, class_name), user)
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Họ tên", "Lớp", "Nhóm", "Điểm kiểm tra trước", "Điểm kiểm tra sau", "Tiến bộ",
                     "Tiến bộ chuẩn hóa g", "Số lượt chơi", "Điểm game cao nhất (%)", "Thời gian chơi (phút)"])
    for row in report["students"]:
        writer.writerow([
            _csv_cell(row["name"]), _csv_cell(row["class_name"]), GROUP_LABELS[row["group"]],
            "" if row["pre"] is None else row["pre"], "" if row["post"] is None else row["post"],
            "" if row["gain"] is None else row["gain"],
            "" if row["normalized_gain"] is None else row["normalized_gain"],
            row["sessions"], "" if row["best_game_percent"] is None else row["best_game_percent"], row["play_minutes"],
        ])
    filename = f"thu-nghiem-gbl-chuong-{course_id}-{datetime.utcnow().date().isoformat()}.csv"
    return Response(content=("﻿" + buffer.getvalue()).encode("utf-8"), media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{filename}"', "Cache-Control": "no-store"})
