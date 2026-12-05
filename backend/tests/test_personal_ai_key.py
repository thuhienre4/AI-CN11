import pytest

from ai_tutor import AITutorError
from config import settings
from models import AIUsage
from test_learning_workflow import api  # noqa: F401  (pytest fixture)

LESSON = 110101
OWN_KEY = "AIzaSyTEST-own-key-1234567890abcd"


@pytest.fixture()
def provider(api, monkeypatch):
    client, Session, identities, headers = api
    calls = []

    async def fake_reply(message, **kwargs):
        calls.append(kwargs)
        return "Trả lời"

    for target in ("routes.chat", "routes.ai_workspace"):
        monkeypatch.setattr(f"{target}.generate_ai_tutor_reply", fake_reply)
    return client, Session, identities, headers, calls


def with_key(headers, key=OWN_KEY):
    return {**headers, "X-Gemini-Key": key}


def test_a_teachers_own_key_is_used_and_not_counted(provider, monkeypatch):
    client, Session, identities, headers, calls = provider
    monkeypatch.setattr(settings, "ai_daily_draft_limit", 0)
    body = {"lesson_id": LESSON, "task": "lesson_plan", "request": "Soạn bài"}
    assert client.post("/api/ai-workspace/generate", json=body, headers=headers["teacher"]).status_code == 429
    response = client.post("/api/ai-workspace/generate", json=body, headers=with_key(headers["teacher"]))
    assert response.status_code == 200
    assert calls[-1]["api_key"] == OWN_KEY
    with Session() as db:
        outcomes = [row.outcome for row in db.query(AIUsage).filter_by(user_id=identities["teacher"])]
        assert "own_key" in outcomes and OWN_KEY not in str(outcomes)


def test_students_cannot_bring_a_key(provider, monkeypatch):
    client, _, identities, headers, calls = provider
    monkeypatch.setattr(settings, "ai_daily_chat_limit", 0)
    response = client.post(
        f"/api/chat/message?user_id={identities['student']}",
        json={"lesson_id": LESSON, "session_id": "s", "user_message": "Kì nén là gì?"},
        headers=with_key(headers["student"]),
    )
    assert response.status_code == 429
    assert calls == []


def test_teacher_chat_uses_the_own_key(provider):
    client, _, identities, headers, calls = provider
    response = client.post(
        f"/api/chat/message?user_id={identities['teacher']}",
        json={"lesson_id": LESSON, "session_id": "s", "user_message": "Kì nén là gì?"},
        headers=with_key(headers["teacher"]),
    )
    assert response.status_code == 201
    assert calls[-1]["api_key"] == OWN_KEY
    assert response.json()["remaining_today"] is None


def test_a_malformed_key_is_refused(provider):
    client, _, _, headers, _ = provider
    body = {"lesson_id": LESSON, "task": "lesson_plan", "request": "Soạn bài"}
    for bad in ("short", "has space in the middle of the key 12345"):
        assert client.post("/api/ai-workspace/generate", json=body, headers=with_key(headers["teacher"], bad)).status_code == 422


def test_checking_a_key_explains_failures(provider, monkeypatch):
    client, _, _, headers, _ = provider

    async def ok(message, **kwargs):
        return "OK"

    monkeypatch.setattr("routes.ai_workspace.generate_ai_tutor_reply", ok)
    assert client.post("/api/ai-workspace/check-key", headers=with_key(headers["teacher"])).json()["ok"] is True
    assert client.post("/api/ai-workspace/check-key", headers=headers["teacher"]).status_code == 422
    assert client.post("/api/ai-workspace/check-key", headers=with_key(headers["student"])).status_code == 422

    async def no_credit(message, **kwargs):
        raise AITutorError("Gemini HTTP 402", 402)

    monkeypatch.setattr("routes.ai_workspace.generate_ai_tutor_reply", no_credit)
    failed = client.post("/api/ai-workspace/check-key", headers=with_key(headers["teacher"]))
    assert failed.status_code == 400 and "hết tín dụng" in failed.json()["detail"]
