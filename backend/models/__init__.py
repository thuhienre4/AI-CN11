from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    Boolean,
    Float,
    ForeignKey,
    Enum as SQLEnum,
    JSON,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from database import Base


class UserRole(str, enum.Enum):
    """User roles in the system."""
    STUDENT = "student"
    TEACHER = "teacher"
    ADMIN = "admin"
    MODERATOR = "moderator"


class School(Base):
    """A school. Its code lets its teachers sign up and be verified at once; classes are named inside a school,
    so 11A1 of one school is never mixed with 11A1 of another."""
    __tablename__ = "schools"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    code = Column(String(16), unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class User(Base):
    """User model for authentication."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(100))
    role = Column(String(20), default=UserRole.STUDENT.value)
    student_class = Column(String(255), default="")  # a student's class, or the comma-separated classes a teacher teaches
    # The school the classes above belong to; empty for independent learners and administrators of the whole system
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True, index=True)
    is_active = Column(Boolean, default=True)
    account_status = Column(String(20), default="verified", nullable=False, index=True)  # pending, verified, rejected
    last_login_at = Column(DateTime, nullable=True)
    # Part of every token; raising it signs the account out on every device (password change, "sign out everywhere")
    token_version = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    courses = relationship("UserCourse", back_populates="user", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="user", cascade="all, delete-orphan")
    quiz_results = relationship("QuizResult", back_populates="user", cascade="all, delete-orphan")
    chat_history = relationship("ChatHistory", back_populates="user", cascade="all, delete-orphan", foreign_keys="ChatHistory.user_id")
    lesson_progress = relationship("LessonProgress", back_populates="user", cascade="all, delete-orphan")
    learning_events = relationship("LearningEvent", back_populates="user", cascade="all, delete-orphan")
    reference_materials = relationship("ReferenceMaterial", back_populates="uploader_user")
    classroom_posts = relationship("ClassroomPost", back_populates="author_user")
    assignment_submissions = relationship(
        "AssignmentSubmission",
        back_populates="student_user",
        foreign_keys="AssignmentSubmission.student_user_id",
    )

    def __repr__(self):
        return f"<User(id={self.id}, username={self.username}, email={self.email})>"


class Course(Base):
    """Course model."""
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text)
    content = Column(Text)
    thumbnail_url = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    lessons = relationship("Lesson", back_populates="course", cascade="all, delete-orphan")
    user_courses = relationship("UserCourse", back_populates="course", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Course(id={self.id}, title={self.title})>"


class UserCourse(Base):
    """User-Course association (enrollment)."""
    __tablename__ = "user_courses"
    __table_args__ = (
        UniqueConstraint("user_id", "course_id", name="uq_user_course_user_course"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    progress = Column(Float, default=0.0)  # 0-100
    enrolled_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="courses")
    course = relationship("Course", back_populates="user_courses")

    def __repr__(self):
        return f"<UserCourse(user_id={self.user_id}, course_id={self.course_id})>"


class Lesson(Base):
    """Lesson model."""
    __tablename__ = "lessons"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text)
    content = Column(Text)
    model_3d_url = Column(String(500))  # URL to 3D model file
    order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    course = relationship("Course", back_populates="lessons")
    questions = relationship("Question", back_populates="lesson", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="lesson", cascade="all, delete-orphan")
    progress_records = relationship("LessonProgress", back_populates="lesson", cascade="all, delete-orphan")
    learning_events = relationship("LearningEvent", back_populates="lesson", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Lesson(id={self.id}, course_id={self.course_id}, title={self.title})>"


class Question(Base):
    """Question model for quizzes."""
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False)
    text = Column(Text, nullable=False)
    question_type = Column(String(50), default="multiple_choice")  # multiple_choice, true_false, text
    difficulty = Column(String(20), default="medium")  # easy, medium, hard
    points = Column(Float, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    lesson = relationship("Lesson", back_populates="questions")
    options = relationship("QuestionOption", back_populates="question", cascade="all, delete-orphan")
    results = relationship("QuizResult", back_populates="question", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Question(id={self.id}, lesson_id={self.lesson_id})>"


class QuestionOption(Base):
    """Options for multiple choice questions."""
    __tablename__ = "question_options"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False)
    text = Column(Text, nullable=False)
    is_correct = Column(Boolean, default=False)
    order = Column(Integer, default=0)

    # Relationships
    question = relationship("Question", back_populates="options")

    def __repr__(self):
        return f"<QuestionOption(id={self.id}, question_id={self.question_id})>"


class QuizAttempt(Base):
    """One quiz session/attempt for a user and lesson."""
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False, index=True)
    total_questions = Column(Integer, default=0)
    correct_answers = Column(Integer, default=0)
    total_points = Column(Float, default=0.0)
    points_earned = Column(Float, default=0.0)
    score_percent = Column(Float, default=0.0)
    time_spent_seconds = Column(Integer, default=0)
    status = Column(String(30), default="submitted")
    started_at = Column(DateTime, default=datetime.utcnow, index=True)
    submitted_at = Column(DateTime, default=datetime.utcnow, index=True)

    user = relationship("User", back_populates="quiz_attempts")
    lesson = relationship("Lesson", back_populates="quiz_attempts")
    results = relationship("QuizResult", back_populates="attempt", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<QuizAttempt(id={self.id}, user_id={self.user_id}, lesson_id={self.lesson_id})>"


class QuizResult(Base):
    """User quiz results."""
    __tablename__ = "quiz_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    attempt_id = Column(Integer, ForeignKey("quiz_attempts.id"), nullable=True, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False)
    selected_answer = Column(Text)  # For text answers or stored option ID
    is_correct = Column(Boolean, default=False)
    points_earned = Column(Float, default=0.0)
    time_spent_seconds = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="quiz_results")
    attempt = relationship("QuizAttempt", back_populates="results")
    question = relationship("Question", back_populates="results")

    def __repr__(self):
        return f"<QuizResult(id={self.id}, user_id={self.user_id}, question_id={self.question_id})>"


class ChatHistory(Base):
    """Chat history with AI chatbot."""
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=True)
    session_id = Column(String(64), nullable=True, index=True)
    user_message = Column(Text, nullable=False)
    ai_response = Column(Text)
    response_mode = Column(String(30), default="fallback")
    feedback = Column(String(20), nullable=True)
    feedback_note = Column(Text, nullable=True)
    # How much help the tutor was allowed to give: hint, more_hint or solution
    help_level = Column(String(20), nullable=True)
    # A teacher's review of an answer a student flagged: open, wrong (the AI was wrong) or ok
    review_status = Column(String(20), nullable=True, index=True)
    review_note = Column(Text, nullable=True)
    reviewed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="chat_history", foreign_keys=[user_id])

    def __repr__(self):
        return f"<ChatHistory(id={self.id}, user_id={self.user_id})>"


class AccountReview(Base):
    """Audit trail of account verification decisions."""
    __tablename__ = "account_reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    decision = Column(String(20), nullable=False)
    note = Column(String(500), default="")
    classes = Column(String(50), default="")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class ClassJoinCode(Base):
    """Code a teacher hands out in class; entering it proves the student was told it there."""
    __tablename__ = "class_join_codes"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(16), unique=True, index=True, nullable=False)
    class_name = Column(String(50), nullable=False, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True, index=True)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    max_uses = Column(Integer, nullable=False)
    used_count = Column(Integer, default=0, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    revoked_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class TeacherInviteCode(Base):
    """Code a school hands to its teachers in person; entering it at sign-up verifies the teacher at once."""
    __tablename__ = "teacher_invite_codes"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(16), unique=True, index=True, nullable=False)
    school_name = Column(String(150), nullable=False)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    classes = Column(String(50), nullable=False)  # comma-separated, given to every teacher who uses the code
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    max_uses = Column(Integer, nullable=False)
    used_count = Column(Integer, default=0, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    revoked_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class PasswordResetCode(Base):
    """One-time code an administrator gives a teacher who forgot the password (there is no e-mail to send a link).
    Only a hash is kept, so the code cannot be read back from the database."""
    __tablename__ = "password_reset_codes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    code_hash = Column(String(64), nullable=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class TeacherProfile(Base):
    """What a teacher states at sign-up so a reviewer can check it. The identifiers (staff id, school phone)
    are only needed for that check and are erased once the account is decided."""
    __tablename__ = "teacher_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False, index=True)
    school_name = Column(String(150), nullable=False, default="")
    department = Column(String(100), nullable=False, default="")
    subjects = Column(String(150), nullable=False, default="")
    staff_id = Column(String(30), nullable=False, default="")
    school_phone = Column(String(20), nullable=False, default="")
    note = Column(String(500), nullable=False, default="")
    school_email = Column(String(150), nullable=False, default="")  # confirmed by a code, when that path was used
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class SchoolGoogleAccount(Base):
    """A school's Google domain (nguyenhue.edu.vn) or one listed Gmail address; a teacher who signs in with Google
    under it is verified, and receives the classes written here."""
    __tablename__ = "school_google_accounts"

    id = Column(Integer, primary_key=True, index=True)
    entry = Column(String(150), unique=True, nullable=False, index=True)
    school_name = Column(String(150), nullable=False)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    classes = Column(String(50), nullable=False, default="")
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    """A notice for a teacher or an administrator about one of their students."""
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    kind = Column(String(20), nullable=False)  # joined, pending, submission, chapter_test, support
    title = Column(String(200), nullable=False)
    body = Column(String(500), nullable=False, default="")
    link = Column(String(200), nullable=False, default="")
    read_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class LoginEvent(Base):
    """One sign-in attempt, kept 90 days for the administrators' dashboard and to spot password guessing.
    The device is kept as a short summary ("Chrome · Windows"), never the full browser string; no password."""
    __tablename__ = "login_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    username_attempt = Column(String(100), nullable=False, default="")
    success = Column(Boolean, nullable=False, index=True)
    reason = Column(String(20), nullable=False)  # ok, wrong_password, unknown_account, inactive, rejected, locked
    ip_address = Column(String(64), nullable=False, default="")
    device = Column(String(60), nullable=False, default="")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class AIUsage(Base):
    """One request to an AI feature: counts the daily allowance and is the audit trail. No message text is kept."""
    __tablename__ = "ai_usage"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    feature = Column(String(20), nullable=False)  # chat, workspace
    outcome = Column(String(30), nullable=False)  # answered, fallback, safety, blocked_limit, blocked_exam
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class ClassAIPause(Base):
    """A class in a test: its students cannot use the AI until paused_until."""
    __tablename__ = "class_ai_pauses"
    __table_args__ = (UniqueConstraint("school_id", "class_name", name="uq_class_ai_pause"),)

    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    class_name = Column(String(50), nullable=False, index=True)
    paused_until = Column(DateTime, nullable=False)
    reason = Column(String(200), nullable=False, default="")
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class LessonProgress(Base):
    """Per-student progress for each lesson."""
    __tablename__ = "lesson_progress"
    __table_args__ = (
        UniqueConstraint("user_id", "lesson_id", name="uq_lesson_progress_user_lesson"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False, index=True)
    status = Column(String(30), default="not_started")  # not_started, in_progress, completed, needs_review
    progress_percent = Column(Float, default=0.0)
    view_count = Column(Integer, default=0)
    simulation_count = Column(Integer, default=0)
    assistant_question_count = Column(Integer, default=0)
    quiz_attempt_count = Column(Integer, default=0)
    best_quiz_score = Column(Float, default=0.0)
    average_quiz_score = Column(Float, default=0.0)
    time_spent_seconds = Column(Integer, default=0)
    last_activity_type = Column(String(50))
    last_accessed_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="lesson_progress")
    lesson = relationship("Lesson", back_populates="progress_records")

    def __repr__(self):
        return f"<LessonProgress(user_id={self.user_id}, lesson_id={self.lesson_id}, status={self.status})>"


class LearningEvent(Base):
    """Fine-grained activity log for personalization."""
    __tablename__ = "learning_events"

    __table_args__ = (
        UniqueConstraint("user_id", "client_event_id", name="uq_learning_event_user_client"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=True, index=True)
    client_event_id = Column(String(80), nullable=True, index=True)
    event_type = Column(String(50), nullable=False, index=True)
    duration_seconds = Column(Integer, default=0)
    score = Column(Float, nullable=True)
    payload = Column(JSON, nullable=True)
    occurred_at = Column(DateTime, default=datetime.utcnow, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    user = relationship("User", back_populates="learning_events")
    lesson = relationship("Lesson", back_populates="learning_events")

    def __repr__(self):
        return f"<LearningEvent(user_id={self.user_id}, event_type={self.event_type})>"


class ReferenceMaterial(Base):
    """Teacher-uploaded reference files shared by all users."""
    __tablename__ = "reference_materials"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, default="")
    course_id = Column(Integer, nullable=True, index=True)
    lesson_id = Column(Integer, nullable=True, index=True)
    file_name = Column(String(255), nullable=False)
    stored_file_name = Column(String(255), nullable=False, unique=True)
    file_type = Column(String(150), default="")
    file_size = Column(Integer, default=0)
    file_checksum = Column(String(64), nullable=True, index=True)
    uploader = Column(String(100), default="Giáo viên")
    uploader_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    uploader_user = relationship("User", back_populates="reference_materials")

    def __repr__(self):
        return f"<ReferenceMaterial(id={self.id}, title={self.title})>"


class ClassroomPost(Base):
    """Shared classroom announcement or discussion post."""
    __tablename__ = "classroom_posts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    body = Column(Text, nullable=False)
    post_type = Column(String(30), default="announcement")
    status = Column(String(30), default="published", index=True)
    course_id = Column(Integer, nullable=True, index=True)
    author = Column(String(100), default="Giáo viên")
    author_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    author_user = relationship("User", back_populates="classroom_posts")


class Assignment(Base):
    """Task assigned to students."""
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    course_id = Column(Integer, nullable=True, index=True)
    lesson_id = Column(Integer, nullable=True, index=True)
    status = Column(String(30), default="published", index=True)
    due_at = Column(DateTime, nullable=True)
    created_by = Column(String(100), default="Giáo viên")
    created_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    # Assessment criteria: [{"name", "description", "points"}]; each is graded on the four RUBRIC_LEVELS
    rubric = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    submissions = relationship("AssignmentSubmission", back_populates="assignment", cascade="all, delete-orphan")


class AssignmentSubmission(Base):
    """Student assignment submission."""
    __tablename__ = "assignment_submissions"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=False, index=True)
    student_user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    student_name = Column(String(100), default="Học sinh")
    content = Column(Text, default="")
    file_name = Column(String(255), nullable=True)
    stored_file_name = Column(String(255), nullable=True, unique=True)
    file_type = Column(String(150), default="")
    file_size = Column(Integer, default=0)
    file_checksum = Column(String(64), nullable=True, index=True)
    score = Column(Float, nullable=True)
    feedback = Column(Text, default="")
    # One level per rubric criterion: the teacher's grading and the student's own rating before submitting
    rubric_levels = Column(JSON, nullable=True)
    self_assessment_levels = Column(JSON, nullable=True)
    self_assessment_note = Column(Text, default="")
    graded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    graded_at = Column(DateTime, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow, index=True)

    assignment = relationship("Assignment", back_populates="submissions")
    student_user = relationship(
        "User",
        back_populates="assignment_submissions",
        foreign_keys=[student_user_id],
    )


class QuizDesign(Base):
    """A quiz game a teacher designed, kept with the teacher's account so it opens on any device."""
    __tablename__ = "quiz_designs"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(120), nullable=False, default="")
    questions = Column(Text, nullable=False, default="[]")  # JSON list of {text, options, correct, seconds, explanation}
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, index=True)


class ChapterTestAttempt(Base):
    """Pre-test or post-test of a chapter in a game-based learning trial; one of each per student and chapter."""
    __tablename__ = "chapter_test_attempts"
    __table_args__ = (UniqueConstraint("user_id", "course_id", "phase", name="uq_chapter_test_phase"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    course_id = Column(Integer, nullable=False, index=True)
    phase = Column(String(10), nullable=False)  # pre, post
    score = Column(Float, nullable=False)  # 0-100
    correct = Column(Integer, nullable=False)
    total = Column(Integer, nullable=False)
    answers = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class GameSession(Base):
    """One finished play of a chapter game."""
    __tablename__ = "game_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    course_id = Column(Integer, nullable=False, index=True)
    score = Column(Float, nullable=False)
    max_score = Column(Float, nullable=False)
    duration_seconds = Column(Integer, default=0)
    rounds = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class GblClassGroup(Base):
    """Which arm of the trial a class is in for one chapter: experimental (plays the game) or control."""
    __tablename__ = "gbl_class_groups"
    __table_args__ = (UniqueConstraint("course_id", "school_id", "class_name", name="uq_gbl_class_group_school"),)

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, nullable=False, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    class_name = Column(String(50), nullable=False)
    group = Column(String(20), nullable=False)  # experimental, control
    set_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
