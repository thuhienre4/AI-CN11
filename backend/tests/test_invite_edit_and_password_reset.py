from datetime import datetime, timedelta

from models import AccountReview, PasswordResetCode, TeacherInviteCode, User
from routes.accounts import MAX_FAILED_CODES
from test_account_verification import PASSWORD, create_invite, forget_failed_codes, register, school  # noqa: F401
from test_google_teacher import google  # noqa: F401
from test_learning_workflow import api  # noqa: F401

NEW_PASSWORD = "doi-mat-khau-9"


def edit_invite(client, headers, invite_id, **fields):
    return client.patch(f"/api/accounts/teacher-invites/{invite_id}", json=fields, headers=headers)


def login(client, username, password):
    return client.post("/api/auth/login", json={"username": username, "password": password})


def teacher(client, headers, username="co_lan"):
    invite = create_invite(client, headers["admin"]).json()
    created = register(client, username, role="teacher", invite_code=invite["code"])
    assert created.status_code == 201
    return created.json()


def issue_code(client, headers, user_id):
    return client.post(f"/api/accounts/{user_id}/password-reset-code", headers=headers)


# ------------------------------------------------------------------ editing an invite
def test_administrator_edits_an_invite(school):
    client, Session, _, headers = school
    invite = create_invite(client, headers["admin"]).json()
    edited = edit_invite(client, headers["admin"], invite["id"], school_name="  THPT  Lê Lợi ", classes="12A1, 12A1,12A2",
                         max_uses=5, extend_days=30)
    assert edited.status_code == 200
    body = edited.json()
    assert (body["school_name"], body["classes"], body["max_uses"], body["code"]) == ("THPT Lê Lợi", "12A1,12A2", 5, invite["code"])
    assert datetime.fromisoformat(body["expires_at"]) > datetime.utcnow() + timedelta(days=29)
    joined = register(client, "gv_le_loi", role="teacher", invite_code=invite["code"])
    assert joined.json()["student_class"] == "12A1,12A2"


def test_edit_rules(school):
    client, Session, _, headers = school
    invite = create_invite(client, headers["admin"], max_uses=2).json()
    assert edit_invite(client, headers["teacher"], invite["id"], max_uses=3).status_code == 403
    assert edit_invite(client, headers["admin"], 99999, max_uses=3).status_code == 404
    assert register(client, "gv_mot", role="teacher", invite_code=invite["code"]).status_code == 201
    assert register(client, "gv_hai", role="teacher", invite_code=invite["code"]).status_code == 201
    too_few = edit_invite(client, headers["admin"], invite["id"], max_uses=1)
    assert too_few.status_code == 422 and "2 giáo viên" in too_few.json()["detail"]
    # a full code gets more seats
    assert edit_invite(client, headers["admin"], invite["id"], max_uses=3).status_code == 200
    assert register(client, "gv_ba", role="teacher", invite_code=invite["code"]).status_code == 201
    assert edit_invite(client, headers["admin"], invite["id"], classes="x" * 51).status_code == 422
    assert create_invite(client, headers["admin"], classes="x" * 51).status_code == 422


def test_new_code_replaces_the_old_one_and_expired_codes_need_extending(school):
    client, Session, _, headers = school
    invite = create_invite(client, headers["admin"]).json()
    swapped = edit_invite(client, headers["admin"], invite["id"], new_code=True).json()
    assert swapped["code"] != invite["code"]
    assert register(client, "gv_cu", role="teacher", invite_code=invite["code"]).status_code == 422
    assert register(client, "gv_moi", role="teacher", invite_code=swapped["code"]).status_code == 201

    with Session() as db:
        db.query(TeacherInviteCode).filter_by(id=invite["id"]).update({"expires_at": datetime.utcnow() - timedelta(minutes=1)})
        db.commit()
    assert edit_invite(client, headers["admin"], invite["id"], max_uses=5).status_code == 409
    assert edit_invite(client, headers["admin"], invite["id"], max_uses=5, extend_days=3).status_code == 200
    assert register(client, "gv_gia_han", role="teacher", invite_code=swapped["code"]).status_code == 201

    assert client.delete(f"/api/accounts/teacher-invites/{invite['id']}", headers=headers["admin"]).status_code == 204
    assert edit_invite(client, headers["admin"], invite["id"], extend_days=3).status_code == 404


# ------------------------------------------------------------------ forgotten password
def test_teacher_resets_a_forgotten_password_with_a_code(school):
    client, Session, _, headers = school
    account = teacher(client, headers)
    signed_in = login(client, "co_lan", PASSWORD).json()["access_token"]

    issued = issue_code(client, headers["admin"], account["id"])
    assert issued.status_code == 201
    code = issued.json()["code"]
    with Session() as db:
        stored = db.query(PasswordResetCode).filter_by(user_id=account["id"]).one()
        assert code not in stored.code_hash  # only a hash is kept
        assert db.query(AccountReview).filter_by(user_id=account["id"], decision="password_code").count() == 1

    weak = client.post("/api/auth/reset-password", json={"username": "co_lan", "code": code, "new_password": "abcdefgh"})
    assert weak.status_code == 422
    done = client.post("/api/auth/reset-password",
                       json={"username": "co_lan@example.com", "code": code.lower()[:4] + "-" + code.lower()[4:], "new_password": NEW_PASSWORD})
    assert done.status_code == 200 and done.json() == {"username": "co_lan"}
    assert login(client, "co_lan", PASSWORD).status_code == 401
    assert login(client, "co_lan", NEW_PASSWORD).status_code == 200
    # devices signed in with the old password are signed out
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {signed_in}"}).status_code == 401
    # the code works once
    again = client.post("/api/auth/reset-password", json={"username": "co_lan", "code": code, "new_password": "lan-moi-2025"})
    assert again.status_code == 422


def test_reset_codes_are_for_one_account_expire_and_are_replaced(school):
    client, Session, _, headers = school
    lan = teacher(client, headers, "co_lan")
    teacher(client, headers, "thay_minh")
    first = issue_code(client, headers["admin"], lan["id"]).json()["code"]
    second = issue_code(client, headers["admin"], lan["id"]).json()["code"]
    reset = lambda username, code: client.post("/api/auth/reset-password", json={"username": username, "code": code, "new_password": NEW_PASSWORD})
    assert reset("co_lan", first).status_code == 422  # the newer code cancelled it
    assert reset("thay_minh", second).status_code == 422  # someone else's code
    assert reset("khong_co_ai", second).status_code == 422
    with Session() as db:
        db.query(PasswordResetCode).filter(PasswordResetCode.used_at.is_(None)).update({"expires_at": datetime.utcnow() - timedelta(minutes=1)})
        db.commit()
    assert reset("co_lan", second).status_code == 422


def test_only_administrators_issue_codes_and_never_for_administrators(school):
    client, Session, _, headers = school
    account = teacher(client, headers)
    assert issue_code(client, headers["teacher"], account["id"]).status_code == 403
    with Session() as db:
        admin_id = db.query(User).filter_by(username="head_admin").one().id
    assert issue_code(client, headers["admin"], admin_id).status_code == 422
    assert issue_code(client, headers["admin"], 99999).status_code == 404


def test_wrong_reset_codes_are_limited(school):
    client, *_ = school
    for _ in range(MAX_FAILED_CODES):
        wrong = client.post("/api/auth/reset-password", json={"username": "teacher_test", "code": "ZZZZZZZZ", "new_password": NEW_PASSWORD})
        assert wrong.status_code == 422
    assert client.post("/api/auth/reset-password", json={"username": "teacher_test", "code": "ZZZZZZZZ", "new_password": NEW_PASSWORD}).status_code == 429


def test_teacher_with_a_google_address_resets_without_a_code(google):
    client, Session, headers = google
    client.post("/api/accounts/google-accounts", headers=headers["admin"],
                json={"entry": "nguyenhue.edu.vn", "school_name": "THPT Nguyễn Huệ", "classes": "11A1"})
    made = register(client, "co_hoa", role="teacher", google_credential="token:hoa@nguyenhue.edu.vn:nguyenhue.edu.vn")
    assert made.status_code == 201

    done = client.post("/api/auth/reset-password/google",
                       json={"google_credential": "token:hoa@nguyenhue.edu.vn:nguyenhue.edu.vn", "new_password": NEW_PASSWORD})
    assert done.status_code == 200 and done.json() == {"username": "co_hoa"}
    assert login(client, "co_hoa", NEW_PASSWORD).status_code == 200

    stranger = client.post("/api/auth/reset-password/google",
                           json={"google_credential": "token:la@gmail.com:", "new_password": NEW_PASSWORD})
    assert stranger.status_code == 404
    other_app = client.post("/api/auth/reset-password/google",
                            json={"google_credential": "other-app:hoa@nguyenhue.edu.vn:", "new_password": NEW_PASSWORD})
    assert other_app.status_code == 422


def test_students_cannot_use_google_reset(google):
    client, Session, headers = google
    student = client.post("/api/auth/reset-password/google",
                          json={"google_credential": "token:student@example.test:", "new_password": NEW_PASSWORD})
    assert student.status_code == 404
