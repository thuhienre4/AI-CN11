from datetime import datetime, timedelta

import pytest

from auth import hash_password
from models import LoginEvent, User
from test_account_verification import bearer, school, update_user  # noqa: F401
from test_learning_workflow import api  # noqa: F401

CHROME_WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"


@pytest.fixture()
def board(school):
    from auth.passwords import login_guard

    login_guard.clear()  # failed attempts of another test must not lock this one out
    client, Session, identities, headers = school
    with Session() as db:
        db.add(User(username="dash_student", email="dash@example.com", full_name="Học sinh Dash", role="student",
                    password_hash=hash_password("dash-pass-1"), student_class="11A1"))
        db.commit()
    return client, Session, identities, headers


def sign_in(client, username, password):
    return client.post("/api/auth/login", json={"username": username, "password": password}, headers={"User-Agent": CHROME_WINDOWS})


def test_only_administrators_see_the_dashboard(board):
    client, _, _, headers = board
    for path in ("/api/admin-dashboard/overview", "/api/admin-dashboard/accounts", "/api/admin-dashboard/logins"):
        assert client.get(path, headers=headers["teacher"]).status_code == 403
        assert client.get(path).status_code == 401
        assert client.get(path, headers=headers["admin"]).status_code == 200


def test_sign_ins_are_logged_without_the_password(board):
    client, Session, _, headers = board
    assert sign_in(client, "dash_student", "wrong-pass-1").status_code == 401
    assert sign_in(client, "nobody_here", "wrong-pass-1").status_code == 401
    assert sign_in(client, "dash_student", "dash-pass-1").status_code == 200

    log = client.get("/api/admin-dashboard/logins", headers=headers["admin"]).json()
    assert [(row["account"], row["success"], row["reason"]) for row in log[:3]] == [
        ("dash_student", True, "ok"), ("nobody_here", False, "unknown_account"), ("dash_student", False, "wrong_password"),
    ]
    assert log[0]["device"] == "Chrome · Windows" and log[0]["name"] == "Học sinh Dash"
    assert "wrong-pass-1" not in str(log) and "dash-pass-1" not in str(log)
    failed = client.get("/api/admin-dashboard/logins?result=failed", headers=headers["admin"]).json()
    assert all(not row["success"] for row in failed) and len(failed) == 2
    with Session() as db:
        assert db.query(User).filter_by(username="dash_student").one().last_login_at is not None


def test_overview_counts_accounts_and_people(board):
    client, _, _, headers = board
    sign_in(client, "dash_student", "dash-pass-1")
    sign_in(client, "dash_student", "dash-pass-1")
    sign_in(client, "dash_student", "bad-pass-99")
    data = client.get("/api/admin-dashboard/overview", headers=headers["admin"]).json()
    assert data["accounts"]["students"] >= 1 and data["accounts"]["administrators"] == 1
    assert data["sign_ins"]["people_today"] == 1
    assert data["sign_ins"]["failed_today"] == 1
    assert len(data["daily"]) == 14
    assert data["daily"][-1]["people"] == 1 and data["daily"][-1]["failed"] == 1


def test_many_failures_from_one_address_are_flagged(board):
    client, _, _, headers = board
    for _ in range(5):
        sign_in(client, "dash_student", "bad-pass-99")
    flagged = client.get("/api/admin-dashboard/overview", headers=headers["admin"]).json()["suspicious_addresses"]
    assert flagged and flagged[0]["failed"] >= 5


def test_account_list_searches_and_filters(board):
    client, _, _, headers = board
    sign_in(client, "dash_student", "dash-pass-1")
    found = client.get("/api/admin-dashboard/accounts?q=Dash", headers=headers["admin"]).json()
    assert found["total"] == 1 and found["items"][0]["username"] == "dash_student"
    assert found["items"][0]["last_login_at"]
    teachers = client.get("/api/admin-dashboard/accounts?role=teacher", headers=headers["admin"]).json()
    assert {item["role"] for item in teachers["items"]} == {"teacher"}
    never = client.get("/api/admin-dashboard/accounts?state=never_signed_in", headers=headers["admin"]).json()
    assert "dash_student" not in {item["username"] for item in never["items"]}


def test_log_keeps_ninety_days(board):
    client, Session, _, headers = board
    with Session() as db:
        db.add(LoginEvent(username_attempt="old", success=True, reason="ok", created_at=datetime.utcnow() - timedelta(days=91)))
        db.commit()
    client.get("/api/admin-dashboard/logins", headers=headers["admin"])
    with Session() as db:
        assert db.query(LoginEvent).filter_by(username_attempt="old").count() == 0
