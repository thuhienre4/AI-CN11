"""Try-it accounts: one of the visitor's own, signed in at once, kept apart from other visitors, removed later."""
from datetime import datetime, timedelta

import pytest

from demo_accounts import DEMO_AI_DAILY_LIMIT, DEMO_EMAIL_DOMAIN, forget_starts
from models import User
from test_learning_workflow import api  # noqa: F401


@pytest.fixture(autouse=True)
def fresh_rate_limit():
    forget_starts()
    yield
    forget_starts()


def start(client, role="student"):
    response = client.post("/api/auth/demo", json={"role": role})
    assert response.status_code == 200, response.text
    body = response.json()
    return body["user"], {"Authorization": f"Bearer {body['access_token']}"}


def test_a_visitor_gets_a_student_account_of_their_own(api):
    client, *_ = api
    first, headers = start(client)
    second, _ = start(client)
    assert first["role"] == "student" and first["email"].endswith(DEMO_EMAIL_DOMAIN)
    assert first["id"] != second["id"]
    assert first["student_class"] != second["student_class"]  # visitors never share a class
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200 and me.json()["username"] == first["username"]


def test_a_try_it_teacher_sees_only_their_own_sample_class(api):
    client, Session, *_ = api
    teacher, headers = start(client, "teacher")
    assert teacher["role"] == "teacher" and teacher["account_status"] == "verified"
    other, _ = start(client, "teacher")
    with Session() as db:
        mine = db.query(User).filter_by(student_class=teacher["student_class"], role="student").count()
        assert mine == 3
        assert teacher["student_class"] != other["student_class"]
    analytics = client.get("/api/learning/teacher/analytics", headers=headers)
    assert analytics.status_code == 200
    assert analytics.json()["summary"]["total_students"] == 3


def test_try_it_accounts_get_a_small_ai_allowance(api):
    client, Session, *_ = api
    from ai_guard import allowance, FEATURE_WORKSPACE

    user, _ = start(client)
    with Session() as db:
        account = db.get(User, user["id"])
        assert allowance(db, account, FEATURE_WORKSPACE).limit == DEMO_AI_DAILY_LIMIT


def test_try_it_accounts_cannot_upload_files(api):
    client, *_ = api
    _, headers = start(client, "teacher")
    upload = client.post("/api/materials", files={"file": ("a.pdf", b"%PDF-1.4", "application/pdf")}, headers=headers)
    assert upload.status_code == 403


def test_nobody_registers_with_the_try_it_names(api):
    client, *_ = api
    taken = client.post("/api/auth/register", json={
        "username": "dungthu-abcd", "email": "a@example.com", "password": "matkhau-an-toan-9",
        "full_name": "A", "role": "student", "student_class": "11A1",
    })
    assert taken.status_code == 400


def test_one_address_starts_only_a_few_accounts_an_hour(api):
    client, *_ = api
    codes = [client.post("/api/auth/demo", json={"role": "student"}).status_code for _ in range(7)]
    assert codes[:6] == [200] * 6 and codes[6] == 429


def test_old_try_it_accounts_are_removed_and_their_tokens_stop_working(api):
    client, Session, *_ = api
    student, student_headers = start(client)
    teacher, teacher_headers = start(client, "teacher")
    with Session() as db:
        db.query(User).filter(User.email.like(f"%{DEMO_EMAIL_DOMAIN}")).update(
            {"created_at": datetime.utcnow() - timedelta(hours=7)}, synchronize_session=False
        )
        db.commit()
    start(client)  # the next visitor's start clears the old ones
    with Session() as db:
        assert db.get(User, student["id"]) is None
        assert db.query(User).filter_by(student_class=teacher["student_class"], role="student").count() == 0
        assert db.get(User, teacher["id"]).is_active is False
    assert client.get("/api/auth/me", headers=student_headers).status_code == 401
    assert client.get("/api/auth/me", headers=teacher_headers).status_code == 401


def test_the_sample_class_has_records_to_report_and_they_go_with_it(api):
    from models import Course, LearningEvent, Lesson, LessonProgress, Question, QuestionOption, QuizResult

    client, Session, *_ = api
    with Session() as db:
        db.add(Course(id=1002, title="Chương II"))
        for lesson_id in (100101, 100102, 100201, 100202, 100203):
            db.add(Lesson(id=lesson_id, course_id=1002, title=f"Bài {lesson_id}", order=lesson_id))
            for number in (1, 2):
                question_id = lesson_id * 10 + number
                db.add(Question(id=question_id, lesson_id=lesson_id, text=f"Câu {question_id}", question_type="multiple_choice", points=1))
                db.add(QuestionOption(question_id=question_id, text="Đúng", is_correct=True))
                db.add(QuestionOption(question_id=question_id, text="Sai", is_correct=False))
        db.commit()
    teacher, headers = start(client, "teacher")
    report = client.get("/api/learning/teacher/report", headers=headers).json()
    assert report["summary"]["active_students"] == 3
    assert report["hard_questions"][0]["wrong_percent"] == 67
    assert report["hard_questions"][0]["common_wrong_answer"] == "Sai"
    assert len(report["self_assessment_flags"]) == 2
    analytics = client.get("/api/learning/teacher/analytics", headers=headers).json()
    assert analytics["summary"]["not_started_students"] == 0
    assert {row["risk_level"] for row in analytics["at_risk_students"]} >= {"high"}
    with Session() as db:
        db.query(User).filter(User.email.like(f"%{DEMO_EMAIL_DOMAIN}")).update(
            {"created_at": datetime.utcnow() - timedelta(hours=7)}, synchronize_session=False
        )
        db.commit()
    start(client)
    with Session() as db:
        for table in (LessonProgress, LearningEvent, QuizResult):
            assert db.query(table).count() == 0
