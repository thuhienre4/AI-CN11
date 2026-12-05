import pytest

from config import settings
from models import AccountReview, TeacherProfile
from test_account_verification import PASSWORD, register, school  # noqa: F401
from test_learning_workflow import api  # noqa: F401

CLIENT_ID = "enginelab-test.apps.googleusercontent.com"


@pytest.fixture()
def google(school, monkeypatch):
    """Google Sign-In with tokens of the form 'token:<email>:<hd>' read by a stand-in for Google."""
    client, Session, identities, headers = school
    monkeypatch.setattr(settings, "google_client_id", CLIENT_ID)

    def fake_token_info(credential):
        _, email, hosted = credential.split(":")
        info = {"aud": CLIENT_ID, "iss": "https://accounts.google.com", "email": email, "email_verified": "true"}
        if credential.startswith("other-app"):
            info["aud"] = "someone-else"
        if hosted:
            info["hd"] = hosted
        return info

    monkeypatch.setattr("google_auth.fetch_token_info", fake_token_info)
    return client, Session, headers


def add_entry(client, headers, entry, classes="11A1"):
    return client.post("/api/accounts/google-accounts", headers=headers["admin"],
                       json={"entry": entry, "school_name": "THPT Nguyễn Huệ", "classes": classes})


def google_teacher(client, username, credential, email="typed@example.com"):
    return register(client, username, role="teacher", email=email, google_credential=credential)


def test_config_says_whether_google_is_on(school, monkeypatch):
    client, *_ = school
    assert client.get("/api/auth/google-config").json() == {"enabled": False, "client_id": None}
    monkeypatch.setattr(settings, "google_client_id", CLIENT_ID)
    assert client.get("/api/auth/google-config").json() == {"enabled": True, "client_id": CLIENT_ID}


def test_only_administrators_list_school_google_accounts_and_never_whole_public_services(google):
    client, _, headers = google
    body = {"entry": "nguyenhue.edu.vn", "school_name": "THPT Nguyễn Huệ"}
    assert client.post("/api/accounts/google-accounts", headers=headers["teacher"], json=body).status_code == 403
    for public in ("gmail.com", "@gmail.com", "edu.vn", "nohost"):
        assert add_entry(client, headers, public).status_code == 422
    assert add_entry(client, headers, "@NguyenHue.edu.vn").json()["entry"] == "nguyenhue.edu.vn"
    assert add_entry(client, headers, "Co.Lan@Gmail.com").json()["entry"] == "co.lan@gmail.com"
    assert add_entry(client, headers, "nguyenhue.edu.vn").status_code == 409
    listed = client.get("/api/accounts/google-accounts", headers=headers["admin"]).json()
    assert listed["enabled"] is True and len(listed["items"]) == 2


def test_a_school_google_account_verifies_the_teacher_with_the_listed_classes(google):
    client, Session, headers = google
    add_entry(client, headers, "nguyenhue.edu.vn", classes="10A1, 10A2")
    created = google_teacher(client, "google_teacher", "token:lan@mail.nguyenhue.edu.vn:nguyenhue.edu.vn")
    assert created.status_code == 201
    body = created.json()
    assert body["account_status"] == "verified"
    assert body["email"] == "lan@mail.nguyenhue.edu.vn"  # the address Google confirmed, not the typed one
    assert body["student_class"] == "10A1,10A2"
    with Session() as db:
        assert db.query(TeacherProfile).filter_by(user_id=body["id"]).one().school_name == "THPT Nguyễn Huệ"
        assert db.query(AccountReview).filter_by(user_id=body["id"]).one().decision == "google_school"
    assert client.post("/api/auth/login", json={"username": "google_teacher", "password": PASSWORD}).status_code == 200


def test_a_listed_gmail_address_works_but_other_gmail_does_not(google):
    client, _, headers = google
    add_entry(client, headers, "co.lan@gmail.com")
    assert google_teacher(client, "listed_gmail", "token:co.lan@gmail.com:").status_code == 201
    refused = google_teacher(client, "other_gmail", "token:someone@gmail.com:")
    assert refused.status_code == 403 and "chưa được nhà trường đăng kí" in refused.json()["detail"]


def test_tokens_for_other_apps_and_one_address_twice_are_refused(google):
    client, _, headers = google
    add_entry(client, headers, "nguyenhue.edu.vn")
    assert google_teacher(client, "wrong_app", "other-app:x@nguyenhue.edu.vn:nguyenhue.edu.vn").status_code == 422
    assert google_teacher(client, "first", "token:same@nguyenhue.edu.vn:").status_code == 201
    assert google_teacher(client, "second", "token:same@nguyenhue.edu.vn:").status_code == 400


def test_google_is_off_without_a_client_id(school):
    client, *_ = school
    response = google_teacher(client, "no_google", "token:a@nguyenhue.edu.vn:")
    assert response.status_code == 503
