import hmac
import logging
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session

from auth import (
    ACCOUNT_PENDING,
    ACCOUNT_REJECTED,
    ACCOUNT_VERIFIED,
    get_authenticated_user,
    hash_password,
    token_for,
    verify_password,
)
from auth.passwords import login_guard, password_problem
from config import settings
from database import get_db
from models import (
    AccountReview,
    AIUsage,
    LoginEvent,
    Notification,
    AssignmentSubmission,
    ChatHistory,
    LearningEvent,
    LessonProgress,
    PasswordResetCode,
    School,
    QuizAttempt,
    QuizDesign,
    QuizResult,
    TeacherProfile,
    User,
)
from google_auth import google_enabled, school_for, verified_google_email
from notifications import notify_about_student, student_label
from routes.accounts import (
    ensure_code_attempts_allowed,
    hash_reset_code,
    record_failed_code,
    clean_class_list,
    redeem_class_code,
    redeem_teacher_code,
    school_by_name,
)
from demo_accounts import (
    DEMO_SESSION,
    create_demo_account,
    expired_demo_accounts,
    is_demo_email,
    start_allowed,
)
from judge_accounts import JUDGE_SESSION, is_judge, is_judge_name, prepare_judge_class, refuse_for_judge
from schemas import (
    AccountDeletion,
    DemoStart,
    GooglePasswordReset,
    PasswordChange,
    PasswordReset,
    Token,
    UserCreate,
    UserLogin,
    UserResponse,
)

logger = logging.getLogger("enginelab")

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def initial_account_status(user_data: UserCreate) -> str:
    if user_data.role.value == "teacher":
        return ACCOUNT_VERIFIED if settings.allow_teacher_self_registration else ACCOUNT_PENDING
    needs_class_check = settings.require_student_verification and user_data.student_class.strip()
    return ACCOUNT_PENDING if needs_class_check else ACCOUNT_VERIFIED



def client_address(request: Request) -> str:
    """Address used to rate-limit class-code guesses. Behind N trusted proxies, the N-th address from the right
    of X-Forwarded-For is the one the outermost proxy saw; entries further left come from the client and can be forged."""
    hops = settings.trusted_proxy_hops
    if hops > 0:
        chain = [part.strip() for part in request.headers.get("x-forwarded-for", "").split(",") if part.strip()]
        if len(chain) >= hops:
            return chain[-hops]
    return request.client.host if request.client else "unknown"

@router.get("/google-config")
def google_config():
    """Whether teachers can verify with the school's Google account, and the public client id the button needs."""
    return {"enabled": google_enabled(), "client_id": settings.google_client_id if google_enabled() else None}


@router.get("/schools")
def public_schools(db: Session = Depends(get_db)):
    """School names for the sign-up form (a student who types a class picks the school). Never the codes."""
    return [{"id": school.id, "name": school.name} for school in db.query(School).order_by(School.name)]


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, request: Request, db: Session = Depends(get_db)):
    """Register a new user."""
    google_school = None
    if user_data.role.value == "teacher" and user_data.google_credential and not (user_data.invite_code or "").strip():
        google_email, hosted_domain = verified_google_email(user_data.google_credential)
        google_school = school_for(db, google_email, hosted_domain)
        if google_school is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Địa chỉ {google_email} chưa được nhà trường đăng kí. Hãy dùng email do trường cấp hoặc xin mã mời.",
            )
        user_data.email = google_email  # the account uses the address Google confirmed
    password_hash = hash_password(user_data.password)  # slow on purpose: keep it outside the transaction
    existing_user = db.query(User).filter(
        (User.username == user_data.username) | (User.email == user_data.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already registered",
        )
    if is_demo_email(user_data.email) or user_data.username.lower().startswith("dungthu-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên đăng nhập và email bắt đầu bằng \"dungthu-\" dành cho tài khoản dùng thử. Hãy chọn tên khác.",
        )
    if is_judge_name(user_data.username, user_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên đăng nhập bắt đầu bằng \"judge-\" dành cho tài khoản giám khảo. Hãy chọn tên khác.",
        )

    if user_data.role.value in {"admin", "moderator"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin and moderator accounts must be created by an administrator.",
        )

    is_teacher = user_data.role.value == "teacher"
    has_invite = bool(is_teacher and user_data.invite_code and user_data.invite_code.strip())
    # A teacher account is created only with the school's invite code or a school Google account
    if is_teacher and not has_invite and google_school is None and not settings.allow_teacher_self_registration:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Giáo viên cần mã trường để đăng kí. Hãy xin mã từ quản trị viên của trường.",
        )
    school, invite = redeem_teacher_code(db, user_data.invite_code, client_address(request)) if has_invite else (None, None)
    if google_school:
        school = (
            db.query(School).filter(School.id == google_school.school_id).first() if google_school.school_id else None
        ) or school_by_name(db, google_school.school_name)

    join_code = None
    if user_data.class_code and user_data.class_code.strip() and user_data.role.value == "student":
        client_key = client_address(request)
        join_code = redeem_class_code(db, user_data.class_code, client_key)
        school_id = join_code.school_id
    elif user_data.role.value == "student" and user_data.student_class.strip():
        # Class names repeat between schools: a student who types a class also says which school
        school_id = user_data.school_id
        if school_id is not None and not db.query(School.id).filter(School.id == school_id).first():
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Không tìm thấy trường đã chọn.")
        if school_id is None and db.query(School.id).first():
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Hãy chọn trường của em.")
    else:
        school_id = school.id if school else None
    verified_by = invite or google_school
    teacher_classes = clean_class_list(
        f"{verified_by.classes if verified_by else ''},{user_data.student_class if is_teacher else ''}"
    )
    if len(teacher_classes) > 255 or any(len(name) > 50 for name in teacher_classes.split(",")):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Danh sách lớp dạy quá dài.")

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        full_name=user_data.full_name,
        password_hash=password_hash,
        role=user_data.role.value,
        student_class=(
            teacher_classes if is_teacher
            else join_code.class_name if join_code
            else user_data.student_class.strip()
        ),
        school_id=school_id,
        account_status=ACCOUNT_VERIFIED if (join_code or school or google_school) else initial_account_status(user_data),
    )

    db.add(new_user)
    if school:
        db.flush()
        school_name = school.name
        db.add(TeacherProfile(user_id=new_user.id, school_name=school_name, subjects=""))
    if google_school:
        db.add(
            AccountReview(
                user_id=new_user.id,
                reviewer_id=google_school.created_by_id,
                decision="google_school",
                note=f"{google_school.school_name} · {user_data.email}",
                classes=google_school.classes,
            )
        )
    if invite:
        db.add(
            AccountReview(
                user_id=new_user.id,
                reviewer_id=invite.created_by_id,
                decision="invite_code",
                note=invite.school_name,
                classes=invite.classes,
            )
        )
    if school and not invite and not google_school:
        db.add(
            AccountReview(
                user_id=new_user.id,
                reviewer_id=new_user.id,
                decision="school_code",
                note=school.name,
                classes=teacher_classes[:50],
            )
        )
    if join_code:
        db.flush()
        db.add(
            AccountReview(
                user_id=new_user.id,
                reviewer_id=join_code.created_by_id,
                decision="class_code",
                note="",
                classes=join_code.class_name,
            )
        )
    if new_user.role == "student" and new_user.student_class:
        who = student_label(new_user, new_user.student_class)
        if join_code:
            notify_about_student(db, new_user, "joined", f"Học sinh mới vào lớp {new_user.student_class}",
                                 f"{who} vừa vào lớp bằng mã lớp.", "/accounts")
        elif new_user.account_status == ACCOUNT_PENDING:
            notify_about_student(db, new_user, "pending", f"Học sinh chờ xác nhận vào lớp {new_user.student_class}",
                                 f"{who} đăng kí vào lớp và đang chờ giáo viên xác nhận.", "/accounts")
    db.commit()
    db.refresh(new_user)

    return new_user


def device_summary(user_agent: str) -> str:
    """'Chrome · Windows' from a browser string; the string itself is not kept."""
    text = (user_agent or "").lower()
    browser = next((name for key, name in (
        ("coc_coc", "Cốc Cốc"), ("edg/", "Edge"), ("opr/", "Opera"), ("firefox", "Firefox"),
        ("chrome", "Chrome"), ("safari", "Safari"),
    ) if key in text), "Khác")
    system = next((name for key, name in (
        ("android", "Android"), ("iphone", "iPhone"), ("ipad", "iPad"), ("windows", "Windows"),
        ("mac os", "macOS"), ("cros", "ChromeOS"), ("linux", "Linux"),
    ) if key in text), "Khác")
    return f"{browser} · {system}"


def record_login(db: Session, request: Request, attempt: str, user: User | None, success: bool, reason: str) -> None:
    db.add(
        LoginEvent(
            user_id=user.id if user else None,
            username_attempt=attempt[:100],
            success=success,
            reason=reason,
            ip_address=client_address(request)[:64],
            device=device_summary(request.headers.get("user-agent", ""))[:60],
        )
    )
    if success and user:
        db.query(User).filter(User.id == user.id).update({"last_login_at": datetime.utcnow()}, synchronize_session=False)
    db.commit()


def _too_many_attempts(seconds: int) -> HTTPException:
    minutes = max(1, round(seconds / 60))
    return HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail=f"Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau khoảng {minutes} phút.",
        headers={"Retry-After": str(seconds)},
    )


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, request: Request, db: Session = Depends(get_db)):
    """Authenticate user and return JWT token."""
    username_or_email = credentials.username.strip()
    address = client_address(request)
    wait = login_guard.wait_seconds(username_or_email, address)
    if wait:
        record_login(db, request, username_or_email, None, False, "locked")
        raise _too_many_attempts(wait)
    user = db.query(User).filter(
        (User.username == username_or_email) | (User.email == username_or_email)
    ).first()

    if user:
        db.expunge(user)  # keeps the loaded fields usable without reopening a transaction
    db.rollback()  # password hashing is slow on purpose: do not hold the database during it

    if not user or not verify_password(credentials.password, user.password_hash):
        login_guard.failed(username_or_email, address)
        logger.warning("Failed login for %r from %s", username_or_email[:100], address)
        record_login(db, request, username_or_email, user, False, "wrong_password" if user else "unknown_account")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sai tài khoản/email hoặc mật khẩu. Nếu chưa có tài khoản, hãy đăng kí trước.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        record_login(db, request, username_or_email, user, False, "inactive")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )
    if user.account_status == ACCOUNT_REJECTED:
        record_login(db, request, username_or_email, user, False, "rejected")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tài khoản đã bị từ chối xác minh. Vui lòng liên hệ giáo viên hoặc quản trị viên.",
        )

    login_guard.succeeded(username_or_email)
    record_login(db, request, username_or_email, user, True, "ok")
    session = timedelta(minutes=settings.access_token_expire_minutes)
    if is_judge(user):
        session = max(session, JUDGE_SESSION)
        prepare_judge_class(db, user, erase_student_account)
    access_token = token_for(user, expires_delta=session)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


def remove_expired_demo_accounts(db: Session) -> None:
    """Students go with all their data; a try-it teacher is only switched off, because a teacher's class
    records are tied to other rows. Its sample students are students and are removed."""
    for user in expired_demo_accounts(db):
        if user.role == "student":
            erase_student_account(db, user)
        else:
            user.is_active = False
            db.commit()


@router.post("/demo", response_model=Token)
def start_demo(payload: DemoStart, request: Request, db: Session = Depends(get_db)):
    """A try-it account of the visitor's own, signed in at once, for a few hours."""
    if not start_allowed(client_address(request)):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Bạn đã tạo nhiều tài khoản dùng thử trong một giờ qua. Hãy thử lại sau, hoặc đăng kí tài khoản.",
        )
    remove_expired_demo_accounts(db)
    user = create_demo_account(db, payload.role)
    db.commit()
    db.refresh(user)
    record_login(db, request, user.username, user, True, "demo")
    return {
        "access_token": token_for(user, expires_delta=DEMO_SESSION),
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", response_model=UserResponse)
def get_current_user(current_user: User = Depends(get_authenticated_user)):
    """Get the authenticated user from the Bearer token."""
    return current_user


# ------------------------------------------------------------------ account security and personal data
def _fresh_token(db: Session, user: User) -> dict:
    """Move the account to a new token version, so every token issued before stops working."""
    user.token_version = (user.token_version or 0) + 1
    db.commit()
    db.refresh(user)
    return {"access_token": token_for(user), "token_type": "bearer"}


@router.post("/change-password")
async def change_password(payload: PasswordChange, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    """Change the password and sign out every other device. Returns a new token for this one."""
    refuse_for_judge(user)
    if not await run_in_threadpool(verify_password, payload.current_password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Mật khẩu hiện tại không đúng.")
    problem = password_problem(payload.new_password, user.username)
    if problem:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=problem)
    if payload.new_password == payload.current_password:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Mật khẩu mới cần khác mật khẩu hiện tại.")
    user.password_hash = await run_in_threadpool(hash_password, payload.new_password)
    return _fresh_token(db, user)


INVALID_RESET_MESSAGE = "Tên đăng nhập hoặc mã đặt lại không đúng, hoặc mã đã hết hạn. Hãy xin mã mới từ quản trị viên."


async def _set_new_password(db: Session, user: User, new_password: str) -> None:
    """Shared by both ways of recovering an account: every device signed in before is signed out."""
    refuse_for_judge(user)
    problem = password_problem(new_password, user.username)
    if problem:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=problem)
    user.password_hash = await run_in_threadpool(hash_password, new_password)
    user.token_version = (user.token_version or 0) + 1
    login_guard.succeeded(user.username)
    login_guard.succeeded(user.email)


@router.post("/reset-password")
async def reset_password(payload: PasswordReset, request: Request, db: Session = Depends(get_db)):
    """Forgotten password: the one-time code from an administrator lets the person choose a new password."""
    address = client_address(request)
    ensure_code_attempts_allowed(address)
    account = payload.username.strip()
    user = db.query(User).filter((User.username == account) | (User.email == account)).first()
    now = datetime.utcnow()
    codes = (
        db.query(PasswordResetCode)
        .filter(PasswordResetCode.user_id == user.id, PasswordResetCode.used_at.is_(None), PasswordResetCode.expires_at > now)
        .all()
        if user
        else []
    )
    given = hash_reset_code(payload.code)
    match = next((item for item in codes if hmac.compare_digest(item.code_hash, given)), None)
    if not match or not user.is_active:
        record_failed_code(address)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=INVALID_RESET_MESSAGE)
    await _set_new_password(db, user, payload.new_password)
    match.used_at = now
    db.commit()
    return {"username": user.username}


@router.post("/reset-password/google")
async def reset_password_with_google(payload: GooglePasswordReset, request: Request, db: Session = Depends(get_db)):
    """A teacher whose account uses a Google address proves it with Google and chooses a new password at once."""
    address = client_address(request)
    ensure_code_attempts_allowed(address)
    google_email, _ = await run_in_threadpool(verified_google_email, payload.google_credential)
    user = db.query(User).filter(User.email == google_email, User.role == "teacher").first()
    if not user or not user.is_active:
        record_failed_code(address)
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không có tài khoản giáo viên dùng địa chỉ {google_email}. Hãy xin mã đặt lại từ quản trị viên.",
        )
    await _set_new_password(db, user, payload.new_password)
    db.commit()
    return {"username": user.username}


@router.post("/logout-all")
def logout_everywhere(db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    """Sign out on every device, for a lost phone or a shared computer. Returns a new token for this one."""
    refuse_for_judge(user)
    return _fresh_token(db, user)


def _row(item) -> dict:
    values = {}
    for column in item.__table__.columns:
        if column.name in {"password_hash", "token_version"}:
            continue
        value = getattr(item, column.name)
        values[column.name] = value.isoformat() if isinstance(value, datetime) else value
    return values


@router.get("/me/data")
def export_my_data(response: Response, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    """Everything the system keeps about the signed-in person, as one JSON document."""
    response.headers["Content-Disposition"] = f'attachment; filename="enginelab-du-lieu-{user.username}.json"'
    response.headers["Cache-Control"] = "no-store"

    def rows(model, column):
        return [_row(item) for item in db.query(model).filter(column == user.id).all()]

    return {
        "exported_at": datetime.utcnow().isoformat() + "Z",
        "account": _row(user),
        "lesson_progress": rows(LessonProgress, LessonProgress.user_id),
        "quiz_attempts": rows(QuizAttempt, QuizAttempt.user_id),
        "quiz_answers": rows(QuizResult, QuizResult.user_id),
        "learning_events": rows(LearningEvent, LearningEvent.user_id),
        "assistant_chats": rows(ChatHistory, ChatHistory.user_id),
        "assignment_submissions": rows(AssignmentSubmission, AssignmentSubmission.student_user_id),
        "account_reviews": rows(AccountReview, AccountReview.user_id),
        "quiz_designs": rows(QuizDesign, QuizDesign.owner_id),
    }


def erase_student_account(db: Session, user: User) -> None:
    """Remove a student account with all its learning data and uploaded files."""
    from routes.classroom import SUBMISSION_DIR

    user_id = user.id
    submissions = db.query(AssignmentSubmission).filter(AssignmentSubmission.student_user_id == user_id).all()
    stored_files = [item.stored_file_name for item in submissions if item.stored_file_name]
    for item in submissions:
        db.delete(item)
    db.query(AccountReview).filter(AccountReview.user_id == user_id).delete()
    db.query(TeacherProfile).filter(TeacherProfile.user_id == user_id).delete()
    db.query(AIUsage).filter(AIUsage.user_id == user_id).delete()
    # Notices about the student carry the student's name: they go with the account
    db.query(Notification).filter((Notification.student_id == user_id) | (Notification.recipient_id == user_id)).delete(synchronize_session=False)
    db.query(LoginEvent).filter(LoginEvent.user_id == user_id).delete()
    db.delete(user)  # progress, quiz attempts and answers, events and chats go with it
    db.commit()
    for name in stored_files:
        try:
            (SUBMISSION_DIR / name).unlink(missing_ok=True)
        except OSError:
            logger.warning("Could not remove submission file %s of a deleted account", name)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_my_account(payload: AccountDeletion, db: Session = Depends(get_db), user: User = Depends(get_authenticated_user)):
    """A student deletes the account and all learning data. Staff accounts are closed by an administrator,
    because their decisions and materials are part of other people's records."""
    if user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tài khoản giáo viên và quản trị viên cần quản trị viên đóng, vì gắn với dữ liệu của lớp.",
        )
    if not await run_in_threadpool(verify_password, payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Mật khẩu hiện tại không đúng.")

    refuse_for_judge(user)
    user_id = user.id
    erase_student_account(db, user)
    logger.warning("Account %s deleted by its owner", user_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
