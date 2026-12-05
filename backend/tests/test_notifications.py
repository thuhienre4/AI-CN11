import pytest

from models import Notification, User
from test_account_verification import bearer, new_code, register, school, update_user  # noqa: F401
from test_learning_workflow import api  # noqa: F401


@pytest.fixture()
def classes(school, monkeypatch):
    """teacher_test teaches 11A1, other_teacher teaches 12B1, head_admin runs the school."""
    client, Session, identities, headers = school
    with Session() as db:
        from auth import hash_password

        db.add(User(username="other_teacher", email="other.teacher@example.com", full_name="Thầy 12B1", role="teacher",
                    password_hash=hash_password("other-pass-1"), student_class="12B1", account_status="verified"))
        db.commit()

    async def crisis_never_reaches_ai(message, **kwargs):  # the tutor must not be called for a crisis message
        raise AssertionError("AI called")

    monkeypatch.setattr("routes.chat.generate_ai_tutor_reply", crisis_never_reaches_ai)
    return client, Session, identities, headers


def inbox(client, headers):
    return client.get("/api/notifications", headers=headers).json()


def test_a_student_joining_by_code_notifies_that_class_teacher_and_the_school(classes):
    client, _, _, headers = classes
    code = new_code(client, headers["teacher"], "11A1").json()["code"]
    assert register(client, "joiner", class_code=code, full_name="Nguyễn An").status_code == 201

    teacher_box = inbox(client, headers["teacher"])
    assert teacher_box[0]["kind"] == "joined" and "Nguyễn An (11A1)" in teacher_box[0]["body"]
    assert teacher_box[0]["read"] is False
    assert inbox(client, headers["admin"])[0]["kind"] == "joined"
    assert inbox(client, bearer("other_teacher")) == []  # another class's teacher hears nothing


def test_a_student_waiting_for_the_class_notifies_its_teacher(classes):
    client, _, _, headers = classes
    register(client, "waiting_student", student_class="12B1")
    other = inbox(client, bearer("other_teacher"))
    assert other and other[0]["kind"] == "pending" and other[0]["link"] == "/accounts"
    assert inbox(client, headers["teacher"]) == []


def test_unread_count_and_marking_read(classes):
    client, _, _, headers = classes
    code = new_code(client, headers["teacher"], "11A1").json()["code"]
    register(client, "reader_one", class_code=code)
    register(client, "reader_two", class_code=code)
    assert client.get("/api/notifications/unread-count", headers=headers["teacher"]).json() == {"unread": 2}
    first = inbox(client, headers["teacher"])[0]["id"]
    assert client.post(f"/api/notifications/{first}/read", headers=headers["teacher"]).status_code == 204
    assert client.get("/api/notifications/unread-count", headers=headers["teacher"]).json() == {"unread": 1}
    assert client.post(f"/api/notifications/{first}/read", headers=bearer("other_teacher")).status_code == 404
    client.post("/api/notifications/read-all", headers=headers["teacher"])
    assert client.get("/api/notifications/unread-count", headers=headers["teacher"]).json() == {"unread": 0}


def test_support_notice_names_the_student_without_the_message_and_is_not_repeated(classes):
    client, Session, identities, headers = classes
    message = "Em bị bắt nạt ở lớp, em chán sống lắm"
    for _ in range(3):
        response = client.post(f"/api/chat/message?user_id={identities['student']}",
                               json={"lesson_id": 110101, "session_id": "s", "user_message": message},
                               headers=bearer("student_test"))
        assert response.status_code == 201
    with Session() as db:
        notices = db.query(Notification).filter_by(kind="support").all()
        recipients = {notice.recipient_id for notice in notices}
        assert len(notices) == len(recipients) == 2  # the class teacher and the administrator, once each
        assert all("bắt nạt ở lớp" not in notice.body and message not in notice.body for notice in notices)
    assert inbox(client, bearer("other_teacher")) == []


def test_assignment_submission_notifies_the_class_teacher(classes):
    client, _, _, headers = classes
    created = client.post("/api/classroom/assignments", headers=headers["teacher"], json={
        "title": "Báo cáo động cơ", "description": "Nộp báo cáo", "student_class": "11A1",
    })
    assert created.status_code == 201, created.text
    submitted = client.post(f"/api/classroom/assignments/{created.json()['id']}/submissions",
                            data={"content": "Bài của em"}, headers=bearer("student_test"))
    assert submitted.status_code == 201, submitted.text
    notice = inbox(client, headers["teacher"])[0]
    assert notice["kind"] == "submission" and "Báo cáo động cơ" in notice["title"]


def test_deleting_a_student_removes_notices_about_them(classes):
    client, Session, _, headers = classes
    code = new_code(client, headers["teacher"], "11A1").json()["code"]
    student_id = register(client, "leaving_student", class_code=code).json()["id"]
    from test_account_verification import PASSWORD

    response = client.request("DELETE", "/api/auth/me", json={"password": PASSWORD}, headers=bearer("leaving_student"))
    assert response.status_code == 204
    with Session() as db:
        assert db.query(Notification).filter_by(student_id=student_id).count() == 0
