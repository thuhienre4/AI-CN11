from config import settings
from models import ChatHistory, LearningEvent
from responsible_ai import (
    CRISIS_REPLY,
    SAFETY_RULES,
    needs_human_support,
    redact_personal_data,
    with_safety_rules,
)
from test_learning_workflow import api  # noqa: F401  (pytest fixture)

LESSON = 110101


def test_redaction_masks_contacts_and_ids_but_keeps_technical_numbers():
    result = redact_personal_data(
        "Em tên Lan, sđt 0912 345 678, mail lan.nguyen@gmail.com, CCCD 001203004567. "
        "Động cơ quay 1500 vòng/phút, tỉ số nén 10:1."
    )
    assert "0912" not in result.text and "@" not in result.text and "001203004567" not in result.text
    assert set(result.kinds) == {"email", "phone", "id_number"}
    assert "1500 vòng/phút" in result.text and "10:1" in result.text
    assert not redact_personal_data("Kỳ nén diễn ra thế nào?").redacted


def test_crisis_detection_and_safety_rules_are_always_appended():
    assert needs_human_support("Em bị bắt nạt ở lớp, em chán sống lắm")
    assert not needs_human_support("Piston chuyển động thế nào ở kỳ thải?")
    assert with_safety_rules("Vai trò riêng").endswith(SAFETY_RULES)


def test_chat_never_sends_or_stores_personal_data(api, monkeypatch):
    client, Session, identities, headers = api
    sent = {}

    async def fake_reply(message, **kwargs):
        sent["message"] = message
        return "Trả lời"

    monkeypatch.setattr("routes.chat.generate_ai_tutor_reply", fake_reply)
    response = client.post(
        f"/api/chat/message?user_id={identities['student']}",
        json={"user_message": "Gọi em qua 0987654321 nhé, kỳ nạp là gì?", "lesson_id": LESSON},
        headers=headers["student"],
    )
    assert response.status_code == 201
    body = response.json()
    assert body["privacy_redacted"] is True and body["ai_generated"] is True
    assert "0987654321" not in sent["message"]
    with Session() as db:
        assert "0987654321" not in db.query(ChatHistory).one().user_message
        assert "0987654321" not in str(db.query(LearningEvent).one().payload)


def test_crisis_message_skips_the_provider(api, monkeypatch):
    client, _, identities, headers = api

    async def must_not_call(*args, **kwargs):
        raise AssertionError("provider called for a crisis message")

    monkeypatch.setattr("routes.chat.generate_ai_tutor_reply", must_not_call)
    response = client.post(
        f"/api/chat/message?user_id={identities['student']}",
        json={"user_message": "Em muốn chết", "lesson_id": LESSON},
        headers=headers["student"],
    )
    assert response.json()["response_mode"] == "safety"
    assert response.json()["ai_response"] == CRISIS_REPLY

    monkeypatch.setattr("routes.ai_workspace.generate_ai_tutor_reply", must_not_call)
    workspace = client.post(
        "/api/ai-workspace/generate",
        json={"lesson_id": LESSON, "task": "explain", "request": "Em muốn chết"},
        headers=headers["student"],
    )
    assert workspace.status_code == 200 and workspace.json()["safety_referral"] is True


def test_feedback_and_erasure_are_scoped_to_the_owner(api, monkeypatch):
    client, Session, identities, headers = api
    monkeypatch.setattr(settings, "ai_api_key", None)
    created = client.post(
        f"/api/chat/message?user_id={identities['student']}",
        json={"user_message": "Kỳ nén là gì?", "lesson_id": LESSON},
        headers=headers["student"],
    ).json()

    url = f"/api/chat/message/{created['id']}/feedback"
    assert client.post(url, json={"rating": "incorrect"}, headers=headers["other"]).status_code == 403
    assert client.post(url, json={"rating": "bogus"}, headers=headers["student"]).status_code == 422
    flagged = client.post(url, json={"rating": "incorrect", "note": "Sai thứ tự kỳ"}, headers=headers["student"])
    assert flagged.status_code == 200 and flagged.json()["feedback"] == "incorrect"

    history = f"/api/chat/history/{identities['student']}"
    assert client.delete(history, headers=headers["other"]).status_code == 403
    assert client.delete(history, headers=headers["student"]).status_code == 204
    with Session() as db:
        assert db.query(ChatHistory).count() == 0


def test_workspace_labels_ai_content_and_teacher_drafts(api, monkeypatch):
    client, _, _, headers = api

    async def fake_reply(message, **kwargs):
        return "Nội dung"

    monkeypatch.setattr("routes.ai_workspace.generate_ai_tutor_reply", fake_reply)
    draft = client.post(
        "/api/ai-workspace/generate",
        json={"lesson_id": LESSON, "task": "assessment", "request": "Tạo đề 5 câu"},
        headers=headers["teacher"],
    ).json()
    assert draft["disclosure"]["ai_generated"] is True
    assert "Giáo viên chịu trách nhiệm" in draft["disclosure"]["notice"]


def test_stray_latex_becomes_plain_symbols_but_money_stays():
    from ai_tutor import clean_model_text

    bs = chr(92)
    text = f"Nạp ${bs}rightarrow$ Nén; Ud = ${bs}sqrt{{3}} {bs}times U_p$; góc 90$^{bs}circ$; giá $5 và $10"
    assert clean_model_text(text) == "Nạp → Nén; Ud = √3 × U_p; góc 90°; giá $5 và $10"
    assert clean_model_text("Không có kí hiệu") == "Không có kí hiệu"
