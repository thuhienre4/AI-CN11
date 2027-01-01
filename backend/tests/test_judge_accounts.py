"""Shared accounts for a jury: they last, ask the AI more, and nobody on the jury can lock the others out."""
from datetime import datetime, timedelta
from types import SimpleNamespace

import pytest

from ai_guard import FEATURE_CHAT, FEATURE_WORKSPACE, allowance
from demo_accounts import DEMO_AI_DAILY_LIMIT, expired_demo_accounts
from judge_accounts import JUDGE_CLASS, ensure_judge_accounts
from models import User
from test_learning_workflow import api  # noqa: F401

PASSWORD = "mat-khau-thu-nghiem"


def config(password):
    return SimpleNamespace(judge_password=password)


@pytest.fixture
def jury(api):
    client, Session, *_ = api
    assert ensure_judge_accounts(Session, config(PASSWORD)) == "ready"
    return client, Session


def sign_in(client, username, password=PASSWORD):
    response = client.post("/api/auth/login", json={"username": username, "password": password})
    return response, {"Authorization": f"Bearer {response.json().get('access_token')}"}


def test_no_password_means_no_accounts(api):
    client, Session, *_ = api
    assert ensure_judge_accounts(Session, config(None)) == "off"
    assert ensure_judge_accounts(Session, config("ngan")) == "refused"
    with Session() as db:
        assert db.query(User).filter(User.username.like("judge-%")).count() == 0


def test_both_judges_sign_in_and_are_never_cleaned_up(jury):
    client, Session = jury
    for username, role in (("judge-student", "student"), ("judge-teacher", "teacher")):
        response, headers = sign_in(client, username)
        assert response.status_code == 200, response.text
        assert response.json()["user"]["role"] == role and response.json()["user"]["account_status"] == "verified"
        assert client.get("/api/auth/me", headers=headers).status_code == 200
    with Session() as db:
        assert expired_demo_accounts(db, datetime.utcnow() + timedelta(days=90)) == []


def test_judges_ask_the_ai_more_than_visitors(jury):
    _, Session = jury
    with Session() as db:
        user = db.query(User).filter_by(username="judge-student").one()
        for feature in (FEATURE_CHAT, FEATURE_WORKSPACE):
            assert allowance(db, user, feature).limit == 100 > DEMO_AI_DAILY_LIMIT


def test_the_teacher_sees_a_class_whose_records_stay_recent(jury):
    client, Session = jury
    _, headers = sign_in(client, "judge-teacher")
    with Session() as db:
        first = {user.username: user.id for user in db.query(User).filter(User.username.like("judge-sample-%"))}
    assert len(first) == 3
    # the jury's own student is in the class too, so what a judge did as a student shows up for the teacher
    assert client.get("/api/learning/teacher/analytics", headers=headers).json()["summary"]["total_students"] == 4

    sign_in(client, "judge-teacher")
    with Session() as db:
        samples = db.query(User).filter(User.username.like("judge-sample-%"))
        assert {user.id for user in samples} == set(first.values())  # the same day: left alone
        samples.update({"created_at": datetime.utcnow() - timedelta(days=3)}, synchronize_session=False)
        db.commit()
    sign_in(client, "judge-teacher")
    with Session() as db:
        samples = db.query(User).filter(User.username.like("judge-sample-%")).all()
        assert len(samples) == 3 and all(user.student_class == JUDGE_CLASS for user in samples)
        assert all(user.created_at > datetime.utcnow() - timedelta(hours=1) for user in samples)  # written again


def test_one_judge_cannot_lock_the_others_out(jury):
    client, Session = jury
    _, student = sign_in(client, "judge-student")
    _, teacher = sign_in(client, "judge-teacher")
    change = {"current_password": PASSWORD, "new_password": "mat-khau-khac-2027"}
    assert client.post("/api/auth/change-password", json=change, headers=student).status_code == 403
    assert client.post("/api/auth/logout-all", headers=teacher).status_code == 403
    assert client.request("DELETE", "/api/auth/me", json={"password": PASSWORD}, headers=student).status_code == 403
    upload = client.post("/api/materials", files={"file": ("a.pdf", b"%PDF-1.4", "application/pdf")}, headers=teacher)
    assert upload.status_code == 403
    with Session() as db:
        student_id = db.query(User).filter_by(username="judge-student").one().id
    assert client.post(f"/api/accounts/{student_id}/reset", json={"note": "x"}, headers=teacher).status_code == 403
    assert sign_in(client, "judge-student")[0].status_code == 200


def test_a_new_password_signs_the_old_guests_out_and_removing_it_closes_the_accounts(jury):
    client, Session = jury
    _, headers = sign_in(client, "judge-student")
    assert ensure_judge_accounts(Session, config("mat-khau-moi-2027")) == "ready"
    assert client.get("/api/auth/me", headers=headers).status_code == 401
    assert sign_in(client, "judge-student")[0].status_code == 401
    assert sign_in(client, "judge-student", "mat-khau-moi-2027")[0].status_code == 200
    assert ensure_judge_accounts(Session, config(None)) == "off"
    assert sign_in(client, "judge-student", "mat-khau-moi-2027")[0].status_code == 403


def test_nobody_registers_with_a_judge_name(api):
    client, *_ = api
    taken = client.post("/api/auth/register", json={
        "username": "judge-head", "email": "a@example.com", "password": "matkhau-an-toan-9",
        "full_name": "A", "role": "student", "student_class": "11A1",
    })
    assert taken.status_code == 400
