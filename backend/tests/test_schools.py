"""A school code verifies teachers; classes are named inside a school, so two schools' 11A1 never mix."""
from datetime import datetime

from sqlalchemy import MetaData, Table, create_engine, inspect, text

from database import Base
from migrations import run_startup_migrations
from models import AccountReview
from test_account_verification import (  # noqa: F401
    bearer,
    forget_failed_codes,
    register,
    school,
    update_user,
)
from test_learning_workflow import api  # noqa: F401


def make_school(client, headers, name):
    created = client.post("/api/accounts/schools", json={"name": name}, headers=headers["admin"])
    assert created.status_code == 201
    return created.json()


def school_teacher(client, code, username, classes):
    made = register(client, username, role="teacher", invite_code=code, student_class=classes)
    assert made.status_code == 201, made.text
    return made.json()


def test_teacher_signs_up_with_the_school_code_and_writes_their_classes(school):
    client, Session, _, headers = school
    nh = make_school(client, headers, "THPT Nguyễn Huệ")
    assert len(nh["code"]) == 8
    teacher = school_teacher(client, nh["code"].lower(), "co_mai", " 11A1, 12A3,11A1 ")
    assert teacher["account_status"] == "verified"
    assert (teacher["school_id"], teacher["student_class"]) == (nh["id"], "11A1,12A3")
    # the code is not used up: the next teacher of the school uses it too
    school_teacher(client, nh["code"], "thay_hung", "10A1")
    with Session() as db:
        log = db.query(AccountReview).filter_by(user_id=teacher["id"]).one()
        assert (log.decision, log.note) == ("school_code", "THPT Nguyễn Huệ")
    listed = {row["name"]: row for row in client.get("/api/accounts/schools", headers=headers["admin"]).json()}
    assert listed["THPT Nguyễn Huệ"]["teachers"] == 2


def test_two_schools_keep_their_11a1_apart(school):
    client, Session, identities, headers = school
    nh = make_school(client, headers, "THPT Nguyễn Huệ")
    ll = make_school(client, headers, "THPT Lê Lợi")
    school_teacher(client, nh["code"], "gv_nh", "11A1")
    school_teacher(client, ll["code"], "gv_ll", "11A1")
    # each teacher makes a class code for their own 11A1
    code_nh = client.post("/api/accounts/class-codes", json={"class_name": "11A1"}, headers=bearer("gv_nh")).json()["code"]
    code_ll = client.post("/api/accounts/class-codes", json={"class_name": "11A1"}, headers=bearer("gv_ll")).json()["code"]
    assert code_nh != code_ll  # making Lê Lợi's code did not replace Nguyễn Huệ's
    hs_nh = register(client, "hs_nh", class_code=code_nh).json()
    hs_ll = register(client, "hs_ll", class_code=code_ll).json()
    assert (hs_nh["school_id"], hs_ll["school_id"]) == (nh["id"], ll["id"])

    members = lambda who: {row["username"] for row in client.get("/api/accounts/class-members", headers=bearer(who)).json()}
    assert members("gv_nh") == {"hs_nh"}
    assert members("gv_ll") == {"hs_ll"}
    dashboard = lambda student, who: client.get(f"/api/learning/users/{student['id']}/dashboard", headers=bearer(who)).status_code
    assert (dashboard(hs_nh, "gv_nh"), dashboard(hs_nh, "gv_ll")) == (200, 403)
    codes = lambda who: [row["code"] for row in client.get("/api/accounts/class-codes", headers=bearer(who)).json()["codes"]]
    assert codes("gv_nh") == [code_nh]

    # exam mode in one school's 11A1 leaves the other school's 11A1 alone
    assert client.post("/api/ai-safety/exam-mode", json={"class_name": "11A1", "minutes": 45}, headers=bearer("gv_nh")).status_code == 200
    assert client.get("/api/chat/status", headers=bearer("hs_nh")).json()["exam_mode_until"]
    assert not client.get("/api/chat/status", headers=bearer("hs_ll")).json()["exam_mode_until"]

    # a notice about a new student goes to the teacher of that school only
    inbox = lambda who: " ".join(item["body"] for item in client.get("/api/notifications", headers=bearer(who)).json())
    assert "hs_ll" in inbox("gv_ll") and "hs_nh" not in inbox("gv_ll")
    assert "hs_nh" in inbox("gv_nh") and "hs_ll" not in inbox("gv_nh")


def test_a_student_who_types_a_class_chooses_the_school(school):
    client, *_ = school
    _, _, _, headers = school
    nh = make_school(client, headers, "THPT Nguyễn Huệ")
    public = client.get("/api/auth/schools").json()
    assert public == [{"id": nh["id"], "name": "THPT Nguyễn Huệ"}]  # never the code
    assert register(client, "hs_khong_truong").status_code == 422
    chosen = register(client, "hs_co_truong", school_id=nh["id"])
    assert chosen.status_code == 201 and chosen.json()["school_id"] == nh["id"]
    assert register(client, "hs_sai_truong", school_id=99999).status_code == 422


def test_teacher_edits_their_own_classes(school):
    client, Session, _, headers = school
    nh = make_school(client, headers, "THPT Nguyễn Huệ")
    school_teacher(client, nh["code"], "co_mai", "11A1")
    changed = client.put("/api/accounts/my-classes", json={"classes": "10A2, 12A1"}, headers=bearer("co_mai"))
    assert changed.status_code == 200 and changed.json()["student_class"] == "10A2,12A1"
    assert client.put("/api/accounts/my-classes", json={"classes": "x" * 51}, headers=bearer("co_mai")).status_code == 422
    assert client.put("/api/accounts/my-classes", json={"classes": "11A1"}, headers=headers["admin"]).status_code == 422
    assert client.put("/api/accounts/my-classes", json={"classes": "11A1"}, headers=bearer("student_test")).status_code == 403
    with Session() as db:
        assert db.query(AccountReview).filter_by(decision="own_classes").count() == 1


def test_administrator_renames_a_school_and_changes_its_code(school):
    client, _, _, headers = school
    nh = make_school(client, headers, "THPT Nguyễn Huệ")
    assert client.post("/api/accounts/schools", json={"name": "THPT Nguyễn Huệ"}, headers=headers["admin"]).status_code == 409
    assert client.post("/api/accounts/schools", json={"name": "X"}, headers=headers["teacher"]).status_code == 403
    changed = client.patch(f"/api/accounts/schools/{nh['id']}", json={"name": "THPT Nguyễn Huệ - Hà Nội", "new_code": True},
                           headers=headers["admin"]).json()
    assert changed["name"] == "THPT Nguyễn Huệ - Hà Nội" and changed["code"] != nh["code"]
    assert register(client, "gv_ma_cu", role="teacher", invite_code=nh["code"]).status_code == 422
    assert register(client, "gv_ma_moi", role="teacher", invite_code=changed["code"]).status_code == 201
    # an invite made for the school carries the school
    invite = client.post("/api/accounts/teacher-invites", json={"school_id": nh["id"], "max_uses": 1}, headers=headers["admin"]).json()
    assert (invite["school_id"], invite["school_name"]) == (nh["id"], "THPT Nguyễn Huệ - Hà Nội")
    joined = register(client, "gv_moi_moi", role="teacher", invite_code=invite["code"], student_class="12A1")
    assert joined.json()["school_id"] == nh["id"] and joined.json()["student_class"] == "12A1"


def test_startup_puts_existing_accounts_into_a_first_school(tmp_path):
    """A database from before schools: every account, code and class setting joins one first school,
    named after the school most teachers wrote, and exam-mode and trial-group rows keep their data."""
    engine = create_engine(f"sqlite:///{tmp_path / 'old.db'}")
    old = MetaData()
    for table in Base.metadata.sorted_tables:
        if table.name in ("class_ai_pauses", "gbl_class_groups"):
            continue
        Table(table.name, old, *[column._copy() for column in table.columns if column.name != "school_id"])
    old.create_all(bind=engine)
    with engine.begin() as connection:
        connection.execute(text(
            "CREATE TABLE class_ai_pauses (id INTEGER PRIMARY KEY, class_name VARCHAR(50) NOT NULL UNIQUE, "
            "paused_until DATETIME NOT NULL, reason VARCHAR(200) NOT NULL DEFAULT '', created_by_id INTEGER NOT NULL, created_at DATETIME)"))
        connection.execute(text("CREATE INDEX ix_class_ai_pauses_class_name ON class_ai_pauses (class_name)"))
        connection.execute(text(
            'CREATE TABLE gbl_class_groups (id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL, class_name VARCHAR(50) NOT NULL, '
            '"group" VARCHAR(20) NOT NULL, set_by INTEGER, updated_at DATETIME, '
            'CONSTRAINT uq_gbl_class_group UNIQUE (course_id, class_name))'))
        connection.execute(text(
            "INSERT INTO users (id, username, email, password_hash, role, student_class, account_status, token_version) VALUES "
            "(1, 'gv', 'gv@x.vn', 'h', 'teacher', '11A1', 'verified', 0), (2, 'hs', 'hs@x.vn', 'h', 'student', '11A1', 'verified', 0)"))
        connection.execute(text("INSERT INTO teacher_profiles (user_id, school_name, department, subjects, staff_id, school_phone, school_email, note) "
                                "VALUES (1, 'THPT Trần Phú', '', '', '', '', '', '')"))
        connection.execute(text("INSERT INTO class_ai_pauses (class_name, paused_until, reason, created_by_id) VALUES ('11A1', :t, 'Kiểm tra', 1)"),
                           {"t": datetime(2030, 1, 1)})
        connection.execute(text('INSERT INTO gbl_class_groups (course_id, class_name, "group", set_by) VALUES (1101, \'11A1\', \'control\', 1)'))

    run_startup_migrations(engine)
    run_startup_migrations(engine)  # a second start changes nothing

    with engine.connect() as connection:
        schools = connection.execute(text("SELECT id, name, code FROM schools")).all()
        assert len(schools) == 1 and schools[0].name == "THPT Trần Phú" and len(schools[0].code) == 8
        school_id = schools[0].id
        assert connection.execute(text("SELECT school_id FROM users ORDER BY id")).scalars().all() == [school_id, school_id]
        assert connection.execute(text("SELECT school_id, class_name, reason FROM class_ai_pauses")).one() == (school_id, "11A1", "Kiểm tra")
        assert connection.execute(text('SELECT school_id, "group" FROM gbl_class_groups')).one() == (school_id, "control")
        constraints = {item["name"] for item in inspect(connection).get_unique_constraints("gbl_class_groups")}
        assert "uq_gbl_class_group_school" in constraints
    engine.dispose()
