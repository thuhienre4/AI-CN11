from datetime import datetime, timedelta

import pytest

from models import AccountReview, EmailCode, TeacherProfile, TeacherVouch, User
from test_account_verification import PASSWORD, TEACHER_PROFILE, bearer, register, school, update_user  # noqa: F401
from test_learning_workflow import api  # noqa: F401

from routes.accounts import failed_code_attempts

SCHOOL = "THPT Nguyễn Huệ"


@pytest.fixture(autouse=True)
def forget_failed_codes():
    failed_code_attempts.clear()


def invited_teachers(client, admin_headers, *names, school_name=SCHOOL):
    invite = client.post("/api/accounts/teacher-invites", headers=admin_headers, json={
        "school_name": school_name, "classes": "11A1", "valid_days": 7, "max_uses": len(names),
    }).json()
    for name in names:
        assert register(client, name, role="teacher", invite_code=invite["code"]).json()["account_status"] == "verified"


def waiting_teacher(client, name, school_name="thpt nguyen hue", **profile):
    response = register(client, name, role="teacher", student_class="11A1",
                        teacher_profile={**TEACHER_PROFILE, "school_name": school_name, **profile})
    assert response.json()["account_status"] == "pending"
    return response.json()["id"]


# ---------------------------------------------------------------- colleagues confirm
def test_two_colleagues_of_the_same_school_verify_a_teacher(school):
    client, Session, _, headers = school
    invited_teachers(client, headers["admin"], "colleague_a", "colleague_b")
    teacher_id = waiting_teacher(client, "newcomer")

    listed = client.get("/api/teacher-verification/colleagues", headers=bearer("colleague_a")).json()
    assert [item["id"] for item in listed] == [teacher_id]
    assert listed[0]["school_name"] == "thpt nguyen hue" and "staff_id" not in listed[0]

    first = client.post(f"/api/teacher-verification/colleagues/{teacher_id}/vouch", headers=bearer("colleague_a")).json()
    assert first == {"vouches": 1, "vouches_required": 2, "verified": False}
    again = client.post(f"/api/teacher-verification/colleagues/{teacher_id}/vouch", headers=bearer("colleague_a")).json()
    assert again["vouches"] == 1
    second = client.post(f"/api/teacher-verification/colleagues/{teacher_id}/vouch", headers=bearer("colleague_b")).json()
    assert second["verified"] is True

    with Session() as db:
        account = db.query(User).filter_by(id=teacher_id).one()
        assert account.account_status == "verified"
        assert account.student_class == ""  # the claimed class is not granted automatically
        log = db.query(AccountReview).filter_by(user_id=teacher_id).one()
        assert log.decision == "colleague_vouch" and "colleague_a" in log.note and "colleague_b" in log.note
        profile = db.query(TeacherProfile).filter_by(user_id=teacher_id).one()
        assert (profile.staff_id, profile.school_phone) == ("", "")


def test_vouching_stays_within_the_school_and_with_verified_teachers(school):
    client, _, _, headers = school
    invited_teachers(client, headers["admin"], "other_school_teacher", school_name="THPT Chu Văn An")
    teacher_id = waiting_teacher(client, "hopeful")
    waiting_teacher(client, "also_waiting")

    assert client.get("/api/teacher-verification/colleagues", headers=bearer("other_school_teacher")).json() == []
    url = f"/api/teacher-verification/colleagues/{teacher_id}/vouch"
    assert client.post(url, headers=bearer("other_school_teacher")).status_code == 404
    assert client.post(url, headers=bearer("also_waiting")).status_code == 403
    assert client.post(url, headers=headers["admin"]).status_code == 403  # administrators approve directly
    assert client.post(url, headers=headers["teacher"]).status_code == 403  # verified, but no school on record
    assert len(client.get("/api/teacher-verification/colleagues", headers=headers["admin"]).json()) == 2


def test_waiting_requests_expire(school):
    client, Session, _, headers = school
    teacher_id = waiting_teacher(client, "forgotten")
    with Session() as db:
        db.query(User).filter_by(id=teacher_id).update({"created_at": datetime.utcnow() - timedelta(days=15)})
        db.commit()
    pending = client.get("/api/accounts/pending", headers=headers["admin"]).json()
    assert teacher_id not in [item["id"] for item in pending]
    with Session() as db:
        assert db.query(User).filter_by(id=teacher_id).one().account_status == "rejected"
        assert db.query(AccountReview).filter_by(user_id=teacher_id).one().decision == "expired"
        assert db.query(TeacherProfile).filter_by(user_id=teacher_id).one().staff_id == ""


# ---------------------------------------------------------------- school email codes
@pytest.fixture()
def mailbox(school, monkeypatch):
    client, Session, identities, headers = school
    sent = []
    monkeypatch.setattr("routes.teacher_verification.mail_configured", lambda: True)
    monkeypatch.setattr("routes.teacher_verification.send_mail", lambda to, subject, body: sent.append((to, body)))
    added = client.post("/api/teacher-verification/domains", headers=headers["admin"],
                        json={"domain": "@NguyenHue.edu.vn", "school_name": SCHOOL})
    assert added.status_code == 201 and added.json()["domain"] == "nguyenhue.edu.vn"
    return client, Session, headers, sent


def code_in(body):
    return next(word.strip(".") for word in body.split() if word.strip(".").isdigit() and len(word.strip(".")) == 6)


def test_only_administrators_add_school_domains_and_never_public_ones(school):
    client, _, _, headers = school
    body = {"domain": "nguyenhue.edu.vn", "school_name": SCHOOL}
    assert client.post("/api/teacher-verification/domains", headers=headers["teacher"], json=body).status_code == 403
    for public in ("gmail.com", "edu.vn", "not a domain"):
        assert client.post("/api/teacher-verification/domains", headers=headers["admin"],
                           json={**body, "domain": public}).status_code == 422


def test_a_code_sent_to_the_school_address_verifies_the_teacher(mailbox):
    client, Session, headers, sent = mailbox
    teacher_id = waiting_teacher(client, "mail_teacher", school_name="Trường gõ sai")
    auth = bearer("mail_teacher")

    status = client.get("/api/teacher-verification/status", headers=auth).json()
    assert status["email_available"] is True and status["account_status"] == "pending"
    assert client.post("/api/teacher-verification/email/request", headers=auth, json={"email": "lan@gmail.com"}).status_code == 422

    sent_to = client.post("/api/teacher-verification/email/request", headers=auth, json={"email": "Lan.GV@mail.NguyenHue.edu.vn"})
    assert sent_to.status_code == 200 and sent_to.json()["sent_to"].endswith("@mail.nguyenhue.edu.vn")
    assert client.post("/api/teacher-verification/email/request", headers=auth, json={"email": "lan.gv@mail.nguyenhue.edu.vn"}).status_code == 429

    code = code_in(sent[-1][1])
    with Session() as db:
        assert code not in db.query(EmailCode).filter_by(user_id=teacher_id).one().code_hash
    wrong = "000000" if code != "000000" else "111111"
    refused = client.post("/api/teacher-verification/email/confirm", headers=auth, json={"code": wrong})
    assert refused.status_code == 422 and "Còn 4 lần" in refused.json()["detail"]
    assert client.post("/api/teacher-verification/email/confirm", headers=auth, json={"code": code}).json() == {"account_status": "verified"}

    with Session() as db:
        profile = db.query(TeacherProfile).filter_by(user_id=teacher_id).one()
        assert profile.school_email == "lan.gv@mail.nguyenhue.edu.vn"
        assert profile.school_name == SCHOOL  # the domain's school, not the typed one
        assert db.query(AccountReview).filter_by(user_id=teacher_id).one().decision == "school_email"
        assert db.query(User).filter_by(id=teacher_id).one().student_class == ""
    assert client.post("/api/teacher-verification/email/confirm", headers=auth, json={"code": code}).status_code == 409


def test_codes_stop_after_too_many_wrong_attempts(mailbox):
    client, _, _, sent = mailbox
    waiting_teacher(client, "guessing_teacher")
    auth = bearer("guessing_teacher")
    client.post("/api/teacher-verification/email/request", headers=auth, json={"email": "guess@nguyenhue.edu.vn"})
    code = code_in(sent[-1][1])
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        client.post("/api/teacher-verification/email/confirm", headers=auth, json={"code": wrong})
    assert client.post("/api/teacher-verification/email/confirm", headers=auth, json={"code": code}).status_code == 429


def test_one_school_address_verifies_one_account(mailbox):
    client, Session, _, sent = mailbox
    waiting_teacher(client, "first_owner")
    client.post("/api/teacher-verification/email/request", headers=bearer("first_owner"), json={"email": "shared@nguyenhue.edu.vn"})
    client.post("/api/teacher-verification/email/confirm", headers=bearer("first_owner"), json={"code": code_in(sent[-1][1])})
    waiting_teacher(client, "second_owner")
    response = client.post("/api/teacher-verification/email/request", headers=bearer("second_owner"), json={"email": "shared@nguyenhue.edu.vn"})
    assert response.status_code == 409


def test_without_mail_the_code_path_is_off(school):
    client, _, _, headers = school
    client.post("/api/teacher-verification/domains", headers=headers["admin"], json={"domain": "nguyenhue.edu.vn", "school_name": SCHOOL})
    waiting_teacher(client, "no_mail_teacher")
    auth = bearer("no_mail_teacher")
    assert client.get("/api/teacher-verification/status", headers=auth).json()["email_available"] is False
    assert client.post("/api/teacher-verification/email/request", headers=auth, json={"email": "a@nguyenhue.edu.vn"}).status_code == 503


def test_verified_accounts_cannot_use_the_waiting_teacher_paths(school):
    client, _, _, headers = school
    assert client.post("/api/teacher-verification/email/request", headers=headers["teacher"], json={"email": "a@nguyenhue.edu.vn"}).status_code == 409
    register(client, "plain_student")
    assert client.post("/api/teacher-verification/email/confirm", headers=bearer("plain_student"), json={"code": "123456"}).status_code == 409
