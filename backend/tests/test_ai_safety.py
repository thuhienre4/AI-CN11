from datetime import datetime, timedelta

import pytest

from ai_guard import HELP_INSTRUCTIONS, local_day_start
from config import settings
from models import AIUsage, ChatHistory, ClassAIPause, User
from responsible_ai import CRISIS_REPLY
from test_learning_workflow import api  # noqa: F401  (pytest fixture)

LESSON = 110101


@pytest.fixture()
def tutor(api, monkeypatch):
    """The student is in 11A1, the teacher teaches 11A1; the provider is replaced and its instructions kept."""
    client, Session, identities, headers = api
    with Session() as db:
        db.query(User).filter_by(username="teacher_test").update({"student_class": "11A1"})
        db.commit()
    calls = []

    async def fake_reply(message, **kwargs):
        calls.append(kwargs)
        return "Trả lời của AI"

    monkeypatch.setattr("routes.chat.generate_ai_tutor_reply", fake_reply)
    monkeypatch.setattr("routes.ai_workspace.generate_ai_tutor_reply", fake_reply)
    return client, Session, identities, headers, calls


def ask(client, identities, headers, text="Kì nén diễn ra thế nào?", who="student", **extra):
    return client.post(
        f"/api/chat/message?user_id={identities[who]}",
        json={"lesson_id": LESSON, "session_id": "lesson-1", "user_message": text, **extra},
        headers=headers[who],
    )


# ---------------------------------------------------------------- hints before solutions
def test_student_gets_a_hint_first_and_the_solution_only_after_trying(tutor):
    client, _, identities, headers, calls = tutor
    first = ask(client, identities, headers, help_level="solution")
    assert first.status_code == 201
    assert first.json()["help_level"] == "more_hint"
    assert HELP_INSTRUCTIONS["more_hint"] in calls[-1]["instruction"]

    assert ask(client, identities, headers).json()["help_level"] == "hint"
    assert HELP_INSTRUCTIONS["hint"] in calls[-1]["instruction"]

    third = ask(client, identities, headers, help_level="solution")
    assert third.json()["help_level"] == "solution"
    assert HELP_INSTRUCTIONS["solution"] in calls[-1]["instruction"]


def test_teachers_get_full_answers(tutor):
    client, _, identities, headers, calls = tutor
    response = ask(client, identities, headers, who="teacher")
    assert response.json()["help_level"] == "solution"


# ---------------------------------------------------------------- daily allowance
def test_daily_allowance_counts_answers_and_refuses_past_the_limit(tutor, monkeypatch):
    client, Session, identities, headers, _ = tutor
    monkeypatch.setattr(settings, "ai_daily_chat_limit", 2)
    assert ask(client, identities, headers).json()["remaining_today"] == 1
    assert ask(client, identities, headers).json()["remaining_today"] == 0
    refused = ask(client, identities, headers)
    assert refused.status_code == 429
    assert "hết 2 lượt" in refused.json()["detail"]

    status = client.get("/api/chat/status", headers=headers["student"]).json()
    assert (status["daily_limit"], status["used_today"], status["remaining_today"]) == (2, 2, 0)
    with Session() as db:
        outcomes = [row.outcome for row in db.query(AIUsage).filter_by(user_id=identities["student"])]
        assert sorted(outcomes) == ["answered", "answered", "blocked_limit"]
        assert db.query(ChatHistory).filter_by(user_id=identities["student"]).count() == 2


def test_yesterdays_use_does_not_count(tutor, monkeypatch):
    client, Session, identities, headers, _ = tutor
    monkeypatch.setattr(settings, "ai_daily_chat_limit", 1)
    with Session() as db:
        db.add(AIUsage(user_id=identities["student"], feature="chat", outcome="answered",
                       created_at=local_day_start() - timedelta(minutes=1)))
        db.commit()
    assert ask(client, identities, headers).status_code == 201


def test_a_student_in_crisis_is_answered_even_without_allowance_or_during_a_test(tutor, monkeypatch):
    client, Session, identities, headers, calls = tutor
    monkeypatch.setattr(settings, "ai_daily_chat_limit", 0)
    with Session() as db:
        db.add(ClassAIPause(class_name="11A1", paused_until=datetime.utcnow() + timedelta(minutes=30),
                            created_by_id=identities["teacher"]))
        db.commit()
    response = ask(client, identities, headers, text="Em bị bắt nạt, em chán sống lắm")
    assert response.status_code == 201
    assert response.json()["ai_response"] == CRISIS_REPLY
    assert calls == []


def test_teacher_drafts_have_their_own_allowance(tutor, monkeypatch):
    client, _, _, headers, _ = tutor
    monkeypatch.setattr(settings, "ai_daily_draft_limit", 1)
    body = {"lesson_id": LESSON, "task": "lesson_plan", "request": "Soạn bài 45 phút"}
    assert client.post("/api/ai-workspace/generate", json=body, headers=headers["teacher"]).status_code == 200
    assert client.post("/api/ai-workspace/generate", json=body, headers=headers["teacher"]).status_code == 429


# ---------------------------------------------------------------- exam mode
def test_teacher_pauses_the_ai_for_their_class_during_a_test(tutor):
    client, _, identities, headers, calls = tutor
    started = client.post("/api/ai-safety/exam-mode", json={"class_name": "11A1", "minutes": 45}, headers=headers["teacher"])
    assert started.status_code == 200
    assert started.json()["paused_until"]

    blocked = ask(client, identities, headers)
    assert blocked.status_code == 423
    assert "kiểm tra" in blocked.json()["detail"]
    workspace = client.post("/api/ai-workspace/generate",
                            json={"lesson_id": LESSON, "task": "explain", "request": "Giải thích"}, headers=headers["student"])
    assert workspace.status_code == 423
    assert client.get("/api/chat/status", headers=headers["student"]).json()["exam_mode_until"]
    assert calls == []

    # The other class and the teacher keep the AI
    assert ask(client, identities, headers, who="teacher").status_code == 201
    states = {item["class_name"]: item for item in client.get("/api/ai-safety/exam-mode", headers=headers["teacher"]).json()}
    assert states["11A1"]["paused_until"]

    assert client.delete("/api/ai-safety/exam-mode/11A1", headers=headers["teacher"]).status_code == 204
    assert ask(client, identities, headers).status_code == 201


def test_only_the_classes_teacher_can_pause_it(tutor):
    client, _, _, headers, _ = tutor
    assert client.post("/api/ai-safety/exam-mode", json={"class_name": "11A2", "minutes": 45}, headers=headers["teacher"]).status_code == 403
    assert client.post("/api/ai-safety/exam-mode", json={"class_name": "11A1", "minutes": 45}, headers=headers["student"]).status_code == 403
    assert client.post("/api/ai-safety/exam-mode", json={"class_name": "11A1", "minutes": 2}, headers=headers["teacher"]).status_code == 422


def test_an_ended_test_no_longer_blocks(tutor):
    client, Session, identities, headers, _ = tutor
    with Session() as db:
        db.add(ClassAIPause(class_name="11A1", paused_until=datetime.utcnow() - timedelta(minutes=1),
                            created_by_id=identities["teacher"]))
        db.commit()
    assert ask(client, identities, headers).status_code == 201


# ---------------------------------------------------------------- review of flagged answers
def flag(client, headers, message_id, rating="incorrect", note="Sai thứ tự các kì"):
    return client.post(f"/api/chat/message/{message_id}/feedback", json={"rating": rating, "note": note}, headers=headers["student"])


def test_teacher_reviews_answers_students_flagged(tutor):
    client, _, identities, headers, _ = tutor
    wrong_id = ask(client, identities, headers).json()["id"]
    fine_id = ask(client, identities, headers, text="Xu páp là gì?").json()["id"]
    helpful_id = ask(client, identities, headers, text="Bu gi là gì?").json()["id"]
    flag(client, headers, wrong_id)
    flag(client, headers, fine_id, rating="inappropriate", note="")
    flag(client, headers, helpful_id, rating="helpful", note="")

    open_items = client.get("/api/ai-safety/flagged", headers=headers["teacher"]).json()
    assert {item["id"] for item in open_items} == {wrong_id, fine_id}
    item = next(item for item in open_items if item["id"] == wrong_id)
    assert item["student_note"] == "Sai thứ tự các kì" and item["answer"] == "Trả lời của AI"
    assert item["student_class"] == "11A1"

    review = lambda message_id, **body: client.post(f"/api/ai-safety/flagged/{message_id}/review", json=body, headers=headers["teacher"])
    assert review(wrong_id, verdict="wrong").status_code == 422
    assert review(wrong_id, verdict="wrong", note="Thứ tự đúng: nạp, nén, nổ, thải.").status_code == 204
    assert review(fine_id, verdict="ok").status_code == 204

    assert client.get("/api/ai-safety/flagged", headers=headers["teacher"]).json() == []
    done = {item["id"]: item for item in client.get("/api/ai-safety/flagged?state=done", headers=headers["teacher"]).json()}
    assert done[wrong_id]["review_status"] == "wrong"
    assert done[wrong_id]["review_note"] == "Thứ tự đúng: nạp, nén, nổ, thải."
    assert done[wrong_id]["reviewed_by"] == "teacher_test"


def test_flags_stay_within_the_teachers_classes(tutor, monkeypatch):
    client, Session, identities, headers, _ = tutor
    with Session() as db:
        db.query(User).filter_by(username="teacher_test").update({"student_class": "12B9"})
        db.commit()
    message_id = ask(client, identities, headers).json()["id"]
    flag(client, headers, message_id)
    assert client.get("/api/ai-safety/flagged", headers=headers["teacher"]).json() == []
    response = client.post(f"/api/ai-safety/flagged/{message_id}/review", json={"verdict": "ok"}, headers=headers["teacher"])
    assert response.status_code == 404
    assert client.get("/api/ai-safety/flagged", headers=headers["student"]).status_code == 403


def test_usage_summary_holds_counts_only(tutor):
    client, _, identities, headers, _ = tutor
    ask(client, identities, headers)
    summary = client.get("/api/ai-safety/usage", headers=headers["teacher"]).json()
    assert summary["outcomes"] == {"answered": 1}
    assert summary["people"] == 1
    assert "Kì nén" not in str(summary)
