import secrets

from sqlalchemy import inspect, text

SCHOOL_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def _add_column_if_missing(connection, inspector, table_name, column_name, ddl):
    if not inspector.has_table(table_name):
        return
    existing_columns = {column["name"] for column in inspector.get_columns(table_name)}
    if column_name in existing_columns:
        return
    connection.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {ddl}"))


def _scope_event_ids_to_user(connection, inspector):
    """client_event_id is unique per user, so two accounts can never collide on one id."""
    indexes = {index["name"]: index for index in inspector.get_indexes("learning_events")}
    legacy = indexes.get("ix_learning_events_client_event_id")
    if legacy and legacy.get("unique"):
        connection.execute(text("DROP INDEX ix_learning_events_client_event_id"))
        legacy = None
    if not legacy:
        connection.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_learning_events_client_event_id "
                "ON learning_events (client_event_id)"
            )
        )
    constraints = {item["name"] for item in inspector.get_unique_constraints("learning_events")}
    if "uq_learning_event_user_client" not in constraints:
        connection.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS uq_learning_event_user_client "
                "ON learning_events (user_id, client_event_id)"
            )
        )


def _rebuild_with_school(connection, inspector, table_name):
    """Tables whose uniqueness now includes the school: SQLite cannot change a constraint, so the table is
    rebuilt from the current model and its rows copied over."""
    from models import ClassAIPause, GblClassGroup

    model = {"class_ai_pauses": ClassAIPause, "gbl_class_groups": GblClassGroup}[table_name]
    columns = [column["name"] for column in inspector.get_columns(table_name)]
    indexes = [index["name"] for index in inspector.get_indexes(table_name) if (index.get("name") or "sqlite_").split("_")[0] != "sqlite"]
    old = f"{table_name}_before_schools"
    connection.execute(text(f"ALTER TABLE {table_name} RENAME TO {old}"))
    for index in indexes:  # they moved with the table and would clash with the new table's indexes
        connection.execute(text(f"DROP INDEX IF EXISTS {index}"))
    model.__table__.create(connection)
    kept = ", ".join(f'"{name}"' for name in columns if name in model.__table__.columns)
    connection.execute(text(f"INSERT INTO {table_name} ({kept}) SELECT {kept} FROM {old}"))
    connection.execute(text(f"DROP TABLE {old}"))


def _move_to_schools(connection, inspector):
    """Classes are named inside a school. Accounts and codes made before schools existed all belong to one
    first school, named after the school most teachers wrote down; an administrator can rename it."""
    if not inspector.has_table("users"):
        return
    first_time = "school_id" not in {column["name"] for column in inspector.get_columns("users")}
    for table in ("users", "class_join_codes", "teacher_invite_codes", "school_google_accounts"):
        _add_column_if_missing(connection, inspector, table, "school_id", "school_id INTEGER REFERENCES schools(id)")
    for table in ("class_ai_pauses", "gbl_class_groups"):
        if inspector.has_table(table) and "school_id" not in {c["name"] for c in inspector.get_columns(table)}:
            _rebuild_with_school(connection, inspector, table)
    if not first_time:
        return
    if not connection.execute(text("SELECT 1 FROM users LIMIT 1")).first():
        return
    name = None
    if inspector.has_table("teacher_profiles"):
        row = connection.execute(text(
            "SELECT school_name FROM teacher_profiles WHERE school_name != '' "
            "GROUP BY school_name ORDER BY COUNT(*) DESC, school_name LIMIT 1"
        )).first()
        name = row[0] if row else None
    school_id = connection.execute(text("SELECT id FROM schools ORDER BY id LIMIT 1")).scalar()
    if school_id is None:
        code = "".join(secrets.choice(SCHOOL_CODE_ALPHABET) for _ in range(8))
        connection.execute(
            text("INSERT INTO schools (name, code, created_at) VALUES (:name, :code, CURRENT_TIMESTAMP)"),
            {"name": name or "Trường của tôi", "code": code},
        )
        school_id = connection.execute(text("SELECT id FROM schools ORDER BY id LIMIT 1")).scalar()
    for table in ("users", "class_join_codes", "teacher_invite_codes", "school_google_accounts",
                  "class_ai_pauses", "gbl_class_groups"):
        if inspector.has_table(table):
            connection.execute(text(f"UPDATE {table} SET school_id = :id WHERE school_id IS NULL"), {"id": school_id})


def run_startup_migrations(engine):
    """Small SQLite-friendly migrations for existing local installs.

    This project does not use Alembic yet. These additive migrations keep old
    local databases compatible after new LMS features add columns.
    """
    with engine.begin() as connection:
        inspector = inspect(connection)
        _add_column_if_missing(
            connection,
            inspector,
            "users",
            "student_class",
            "student_class VARCHAR(50) DEFAULT ''",
        )
        _add_column_if_missing(connection, inspector, "users", "last_login_at", "last_login_at DATETIME")
        _add_column_if_missing(
            connection,
            inspector,
            "users",
            "token_version",
            "token_version INTEGER NOT NULL DEFAULT 0",
        )
        # Accounts that predate verification stay usable.
        _add_column_if_missing(
            connection,
            inspector,
            "users",
            "account_status",
            "account_status VARCHAR(20) NOT NULL DEFAULT 'verified'",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "quiz_results",
            "attempt_id",
            "attempt_id INTEGER REFERENCES quiz_attempts(id)",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "chat_history",
            "session_id",
            "session_id VARCHAR(64)",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "chat_history",
            "response_mode",
            "response_mode VARCHAR(30) DEFAULT 'fallback'",
        )
        _add_column_if_missing(connection, inspector, "chat_history", "feedback", "feedback VARCHAR(20)")
        _add_column_if_missing(connection, inspector, "assignments", "rubric", "rubric JSON")
        for column, ddl in (
            ("rubric_levels", "rubric_levels JSON"),
            ("self_assessment_levels", "self_assessment_levels JSON"),
            ("self_assessment_note", "self_assessment_note TEXT DEFAULT ''"),
        ):
            _add_column_if_missing(connection, inspector, "assignment_submissions", column, ddl)
        _add_column_if_missing(connection, inspector, "chat_history", "feedback_note", "feedback_note TEXT")
        for column, ddl in (
            ("help_level", "help_level VARCHAR(20)"),
            ("review_status", "review_status VARCHAR(20)"),
            ("review_note", "review_note TEXT"),
            ("reviewed_by_id", "reviewed_by_id INTEGER REFERENCES users(id)"),
            ("reviewed_at", "reviewed_at DATETIME"),
        ):
            _add_column_if_missing(connection, inspector, "chat_history", column, ddl)
        _add_column_if_missing(
            connection, inspector, "teacher_profiles", "school_email", "school_email VARCHAR(150) NOT NULL DEFAULT ''"
        )
        # Teachers are verified by invite code only: identifiers collected earlier are no longer kept
        if inspector.has_table("teacher_profiles"):
            connection.execute(
                text(
                    "UPDATE teacher_profiles SET staff_id = '', school_phone = '', school_email = '', note = '' "
                    "WHERE staff_id != '' OR school_phone != '' OR school_email != '' OR note != ''"
                )
            )
        for table in ("email_codes", "teacher_vouches", "school_email_domains"):
            if inspector.has_table(table):
                connection.execute(text(f"DROP TABLE {table}"))
        _add_column_if_missing(
            connection,
            inspector,
            "learning_events",
            "client_event_id",
            "client_event_id VARCHAR(80)",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "learning_events",
            "occurred_at",
            "occurred_at DATETIME",
        )
        if inspector.has_table("learning_events"):
            _scope_event_ids_to_user(connection, inspector)
        _add_column_if_missing(
            connection,
            inspector,
            "reference_materials",
            "file_checksum",
            "file_checksum VARCHAR(64)",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "classroom_posts",
            "status",
            "status VARCHAR(30) DEFAULT 'published'",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "assignments",
            "status",
            "status VARCHAR(30) DEFAULT 'published'",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "assignment_submissions",
            "file_checksum",
            "file_checksum VARCHAR(64)",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "assignment_submissions",
            "score",
            "score FLOAT",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "assignment_submissions",
            "feedback",
            "feedback TEXT DEFAULT ''",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "assignment_submissions",
            "graded_by",
            "graded_by INTEGER REFERENCES users(id)",
        )
        _add_column_if_missing(
            connection,
            inspector,
            "assignment_submissions",
            "graded_at",
            "graded_at DATETIME",
        )
        _move_to_schools(connection, inspect(connection))
