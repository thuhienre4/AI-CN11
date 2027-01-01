import hashlib
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from auth import (
    ACCOUNT_PENDING,
    ACCOUNT_REJECTED,
    ACCOUNT_VERIFIED,
    is_administrator,
    require_admin_user,
    same_school,
    school_scope,
    require_teacher_user,
    teacher_class_names,
)
from database import get_db
from google_auth import google_enabled, normalise_entry
from judge_accounts import refuse_for_judge
from models import (
    AccountReview,
    ClassJoinCode,
    PasswordResetCode,
    School,
    SchoolGoogleAccount,
    TeacherInviteCode,
    TeacherProfile,
    User,
)
from schemas import TeacherProfileOut

router = APIRouter(prefix="/api/accounts", tags=["Account verification"])

# No 0/O or 1/I/L: students copy the code from a board.
CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
CODE_LENGTH = 8
MAX_BATCH_SIZE = 100
MAX_FAILED_CODES = 10
FAILED_CODE_WINDOW_SECONDS = 600
INVALID_CODE_MESSAGE = "Mã lớp không đúng hoặc đã hết hạn. Hãy hỏi lại giáo viên."
INVALID_INVITE_MESSAGE = "Mã trường / Mã mời giáo viên không đúng hoặc đã hết hạn. Hãy hỏi lại nhà trường."
MAX_INVITE_CLASSES = 50  # length of teacher_invite_codes.classes
RESET_CODE_HOURS = 24

# Per process: with several workers each one counts separately.
failed_code_attempts: dict[str, deque] = defaultdict(deque)


class AccountSummary(BaseModel):
    id: int
    username: str
    full_name: str | None = None
    email: str
    role: str
    student_class: str = ""
    school_id: int | None = None
    account_status: str
    created_at: datetime
    teacher_profile: TeacherProfileOut | None = None

    class Config:
        from_attributes = True


class ReviewRequest(BaseModel):
    decision: Literal["approve", "reject"]
    note: str = Field(default="", max_length=500)
    classes: str | None = Field(default=None, max_length=255)


class ClassAssignment(BaseModel):
    classes: str = Field(min_length=1, max_length=255)


class BatchReviewRequest(BaseModel):
    user_ids: list[int] = Field(min_length=1, max_length=MAX_BATCH_SIZE)
    decision: Literal["approve", "reject"]
    note: str = Field(default="", max_length=500)


class ResetRequest(BaseModel):
    note: str = Field(min_length=1, max_length=500)


class ClassCodeRequest(BaseModel):
    class_name: str = Field(min_length=1, max_length=50)
    valid_days: int = Field(default=7, ge=1, le=30)
    max_uses: int = Field(default=50, ge=1, le=100)


class ClassCodeResponse(BaseModel):
    id: int
    code: str
    class_name: str
    max_uses: int
    used_count: int
    expires_at: datetime

    class Config:
        from_attributes = True


class SchoolRequest(BaseModel):
    name: str = Field(min_length=3, max_length=150)


class SchoolUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=3, max_length=150)
    # When the code was shown somewhere it should not be; teachers already signed up are not affected
    new_code: bool = False


class SchoolResponse(BaseModel):
    id: int
    name: str
    code: str
    teachers: int = 0
    students: int = 0


class MyClasses(BaseModel):
    classes: str = Field(default="", max_length=255)


class TeacherInviteRequest(BaseModel):
    school_name: str = Field(default="", max_length=150)
    school_id: int | None = None
    # Optional: a teacher usually teaches several classes and adds them when making class codes
    classes: str = Field(default="", max_length=255)
    valid_days: int = Field(default=7, ge=1, le=30)
    max_uses: int = Field(default=10, ge=1, le=50)


class TeacherInviteUpdate(BaseModel):
    """Only the fields sent are changed."""
    school_name: str | None = Field(default=None, min_length=3, max_length=150)
    school_id: int | None = None
    classes: str | None = Field(default=None, max_length=255)
    max_uses: int | None = Field(default=None, ge=1, le=50)
    # Counted from now: 0 keeps the current end date
    extend_days: int = Field(default=0, ge=0, le=30)
    # A code shown somewhere it should not be gets a fresh one; teachers already signed up keep their accounts
    new_code: bool = False


class PasswordResetIssued(BaseModel):
    username: str
    code: str
    expires_at: datetime


class TeacherInviteResponse(BaseModel):
    id: int
    code: str
    school_name: str
    school_id: int | None = None
    classes: str
    max_uses: int
    used_count: int
    expires_at: datetime

    class Config:
        from_attributes = True


class ClassCodeList(BaseModel):
    classes: list[str]
    codes: list[ClassCodeResponse]


class ReviewRecord(BaseModel):
    id: int
    user_id: int
    username: str
    reviewer_id: int
    reviewer: str
    decision: str
    note: str
    classes: str
    created_at: datetime


def clean_class_list(classes: str | None) -> str:
    names = [name.strip() for name in (classes or "").split(",")]
    return ",".join(dict.fromkeys(name for name in names if name))


def can_review(reviewer: User, account: User) -> bool:
    """Administrators review everyone; a teacher only reviews students of an assigned class in the same school."""
    if is_administrator(reviewer):
        return True
    return (
        account.role == "student"
        and account.school_id == reviewer.school_id
        and (account.student_class or "").strip() in teacher_class_names(reviewer)
    )


def can_manage_class(user: User, class_name: str, school_id: int | None = None) -> bool:
    if is_administrator(user):
        return True
    return school_id == user.school_id and class_name in teacher_class_names(user)


def unique_code(db: Session, model) -> str:
    while True:
        code = new_code()
        if not db.query(model.id).filter(model.code == code).first():
            return code


def school_by_name(db: Session, name: str) -> School:
    """The school with this name, made when it does not exist yet (invites and Google entries name a school)."""
    name = " ".join((name or "").split())
    if len(name) < 3:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Vui lòng chọn hoặc nhập tên trường.")
    school = db.query(School).filter(School.name == name).first()
    if school is None:
        school = School(name=name, code=unique_code(db, School))
        db.add(school)
        db.flush()
    return school


def chosen_school(db: Session, school_id: int | None, school_name: str) -> School:
    if school_id is not None:
        school = db.query(School).filter(School.id == school_id).first()
        if school is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy trường.")
        return school
    return school_by_name(db, school_name)


def record_failed_code(client_key: str) -> None:
    failed_code_attempts[client_key].append(time.monotonic())


def ensure_code_attempts_allowed(client_key: str) -> None:
    attempts = failed_code_attempts[client_key]
    while attempts and time.monotonic() - attempts[0] > FAILED_CODE_WINDOW_SECONDS:
        attempts.popleft()
    if len(attempts) >= MAX_FAILED_CODES:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Nhập sai mã lớp quá nhiều lần. Vui lòng thử lại sau ít phút.",
        )


def new_code() -> str:
    return "".join(secrets.choice(CODE_ALPHABET) for _ in range(CODE_LENGTH))


def normalise_code(raw_code: str) -> str:
    return raw_code.strip().upper().replace(" ", "").replace("-", "")


def redeem_teacher_code(db: Session, raw_code: str, client_key: str) -> tuple[School, TeacherInviteCode | None]:
    """A school's own code, or a limited invite for it. Failed guesses count against the class-code limit."""
    ensure_code_attempts_allowed(client_key)
    school = db.query(School).filter(School.code == normalise_code(raw_code)).first()
    if school is not None:
        return school, None
    invite = redeem_teacher_invite(db, raw_code, client_key)
    school = db.query(School).filter(School.id == invite.school_id).first() if invite.school_id else None
    return school or school_by_name(db, invite.school_name), invite


def redeem_teacher_invite(db: Session, raw_code: str, client_key: str) -> TeacherInviteCode:
    """Use up one seat of a teacher invite; failed guesses count against the same limit as class codes."""
    ensure_code_attempts_allowed(client_key)
    code = normalise_code(raw_code)
    claimed = (
        db.query(TeacherInviteCode)
        .filter(
            TeacherInviteCode.code == code,
            TeacherInviteCode.revoked_at.is_(None),
            TeacherInviteCode.expires_at > datetime.utcnow(),
            TeacherInviteCode.used_count < TeacherInviteCode.max_uses,
        )
        .update({"used_count": TeacherInviteCode.used_count + 1}, synchronize_session=False)
    )
    if not claimed:
        record_failed_code(client_key)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=INVALID_INVITE_MESSAGE)
    return db.query(TeacherInviteCode).filter(TeacherInviteCode.code == code).one()


def hash_reset_code(code: str) -> str:
    return hashlib.sha256(normalise_code(code).encode()).hexdigest()


def invite_classes(classes: str) -> str:
    cleaned = clean_class_list(classes)
    if len(cleaned) > MAX_INVITE_CLASSES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Danh sách lớp quá dài (tối đa {MAX_INVITE_CLASSES} kí tự). Giáo viên tự thêm lớp khi tạo mã lớp.",
        )
    return cleaned


def erase_profile_identifiers(db: Session, account: User) -> None:
    """Once a teacher is decided, the staff id and phone number have served their purpose."""
    db.query(TeacherProfile).filter(TeacherProfile.user_id == account.id).update(
        {"staff_id": "", "school_phone": ""}, synchronize_session=False
    )


def with_profiles(db: Session, accounts: list[User]) -> list[AccountSummary]:
    teacher_ids = [account.id for account in accounts if account.role == "teacher"]
    profiles = (
        {item.user_id: item for item in db.query(TeacherProfile).filter(TeacherProfile.user_id.in_(teacher_ids))}
        if teacher_ids
        else {}
    )
    return [
        AccountSummary.model_validate(account).model_copy(
            update={"teacher_profile": TeacherProfileOut.model_validate(profiles[account.id]) if account.id in profiles else None}
        )
        for account in accounts
    ]


def redeem_class_code(db: Session, raw_code: str, client_key: str) -> ClassJoinCode:
    """Use up one seat of a code; the conditional update keeps concurrent sign-ups within max_uses."""
    ensure_code_attempts_allowed(client_key)
    code = normalise_code(raw_code)
    claimed = (
        db.query(ClassJoinCode)
        .filter(
            ClassJoinCode.code == code,
            ClassJoinCode.revoked_at.is_(None),
            ClassJoinCode.expires_at > datetime.utcnow(),
            ClassJoinCode.used_count < ClassJoinCode.max_uses,
        )
        .update({"used_count": ClassJoinCode.used_count + 1}, synchronize_session=False)
    )
    if not claimed:
        record_failed_code(client_key)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=INVALID_CODE_MESSAGE)
    return db.query(ClassJoinCode).filter(ClassJoinCode.code == code).one()


def apply_decision(db: Session, account: User, reviewer: User, decision: str, note: str, classes: str) -> None:
    account.student_class = classes
    account.account_status = ACCOUNT_VERIFIED if decision == "approve" else ACCOUNT_REJECTED
    if account.role == "teacher":
        erase_profile_identifiers(db, account)
    db.add(AccountReview(user_id=account.id, reviewer_id=reviewer.id, decision=decision, note=note, classes=classes))


def account_or_404(db: Session, user_id: int) -> User:
    account = db.query(User).filter(User.id == user_id).first()
    if not account:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy tài khoản.")
    return account


@router.get("/pending", response_model=list[AccountSummary])
def list_pending_accounts(
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    pending = (
        db.query(User)
        .filter(User.account_status == ACCOUNT_PENDING)
        .order_by(User.created_at)
        .all()
    )
    return with_profiles(db, [account for account in pending if can_review(reviewer, account)])


@router.post("/{user_id}/review", response_model=AccountSummary)
def review_account(
    user_id: int,
    payload: ReviewRequest,
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    account = account_or_404(db, user_id)
    if not can_review(reviewer, account):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản này không thuộc phạm vi xác minh của bạn.")
    if account.account_status != ACCOUNT_PENDING:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Tài khoản này đã được xử lý.")

    approved = payload.decision == "approve"
    if not approved and not payload.note.strip():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Vui lòng ghi lí do từ chối.")

    classes = account.student_class or ""
    if is_administrator(reviewer) and payload.classes is not None:
        classes = clean_class_list(payload.classes)
    if approved and account.role == "teacher" and not clean_class_list(classes):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Vui lòng gán ít nhất một lớp cho giáo viên.")

    apply_decision(db, account, reviewer, payload.decision, payload.note.strip(), classes)
    db.commit()
    db.refresh(account)
    return account


@router.post("/review-batch")
def review_accounts_in_batch(
    payload: BatchReviewRequest,
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    """Decide for many students at once; anything out of scope is reported, never applied."""
    note = payload.note.strip()
    if payload.decision == "reject" and not note:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Vui lòng ghi lí do từ chối.")

    accounts = {item.id: item for item in db.query(User).filter(User.id.in_(payload.user_ids))}
    reviewed, skipped = [], []
    for user_id in dict.fromkeys(payload.user_ids):
        account = accounts.get(user_id)
        usable = (
            account is not None
            and account.role == "student"
            and account.account_status == ACCOUNT_PENDING
            and can_review(reviewer, account)
        )
        if not usable:
            skipped.append(user_id)
            continue
        apply_decision(db, account, reviewer, payload.decision, note, account.student_class or "")
        reviewed.append(user_id)
    db.commit()
    return {"reviewed": reviewed, "skipped": skipped}


@router.post("/{user_id}/reset", response_model=AccountSummary)
def reset_account(
    user_id: int,
    payload: ResetRequest,
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    """Undo a decision: the account goes back to waiting, so it leaves the class or may sign in again."""
    account = account_or_404(db, user_id)
    refuse_for_judge(account)
    if account.id == reviewer.id or is_administrator(account):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Không thể đặt lại tài khoản này.")
    if not can_review(reviewer, account):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản này không thuộc phạm vi xác minh của bạn.")
    if account.account_status == ACCOUNT_PENDING:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Tài khoản này đang chờ xác minh.")
    account.account_status = ACCOUNT_PENDING
    db.add(
        AccountReview(
            user_id=account.id,
            reviewer_id=reviewer.id,
            decision="reset",
            note=payload.note.strip(),
            classes=account.student_class or "",
        )
    )
    db.commit()
    db.refresh(account)
    return account


@router.get("/class-members", response_model=list[AccountSummary])
def list_class_members(
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    query = db.query(User).filter(
        User.role == "student",
        User.account_status.in_([ACCOUNT_VERIFIED, ACCOUNT_REJECTED]),
        User.student_class != "",
    )
    if not is_administrator(reviewer):
        query = query.filter(
            User.student_class.in_(teacher_class_names(reviewer)), same_school(User.school_id, reviewer.school_id)
        )
    return query.order_by(User.student_class, User.full_name, User.username).all()


@router.get("/class-codes", response_model=ClassCodeList)
def list_class_codes(
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    query = db.query(ClassJoinCode).filter(
        ClassJoinCode.revoked_at.is_(None),
        ClassJoinCode.expires_at > datetime.utcnow(),
    )
    classes = sorted(teacher_class_names(reviewer))
    query = query.filter(school_scope(ClassJoinCode.school_id, reviewer))
    if not is_administrator(reviewer):
        query = query.filter(ClassJoinCode.class_name.in_(classes))
    return {"classes": classes, "codes": query.order_by(ClassJoinCode.class_name).all()}


@router.post("/class-codes", response_model=ClassCodeResponse, status_code=status.HTTP_201_CREATED)
def create_class_code(
    payload: ClassCodeRequest,
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    """Create a code for a class; a class has one live code, so this replaces the previous one."""
    class_name = payload.class_name.strip()
    if not class_name or "," in class_name:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Tên lớp không hợp lệ.")
    if not can_manage_class(reviewer, class_name, reviewer.school_id):
        # A verified teacher adds a class they teach by making its code; the decision is logged
        current = clean_class_list(reviewer.student_class)
        added = clean_class_list(f"{current},{class_name}")
        if len(added) > 255:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Danh sách lớp phụ trách quá dài.")
        reviewer.student_class = added
        db.add(AccountReview(user_id=reviewer.id, reviewer_id=reviewer.id, decision="add_class", note="", classes=class_name))
    now = datetime.utcnow()
    db.query(ClassJoinCode).filter(
        ClassJoinCode.class_name == class_name,
        same_school(ClassJoinCode.school_id, reviewer.school_id),
        ClassJoinCode.revoked_at.is_(None),
    ).update({"revoked_at": now}, synchronize_session=False)
    code = ClassJoinCode(
        code=new_code(),
        class_name=class_name,
        school_id=reviewer.school_id,
        created_by_id=reviewer.id,
        max_uses=payload.max_uses,
        expires_at=now + timedelta(days=payload.valid_days),
    )
    db.add(code)
    db.commit()
    db.refresh(code)
    return code


@router.delete("/class-codes/{code_id}", status_code=status.HTTP_204_NO_CONTENT)
def revoke_class_code(
    code_id: int,
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    code = db.query(ClassJoinCode).filter(ClassJoinCode.id == code_id).first()
    if not code or not can_manage_class(reviewer, code.class_name, code.school_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy mã lớp.")
    code.revoked_at = code.revoked_at or datetime.utcnow()
    db.commit()


@router.get("/teachers", response_model=list[AccountSummary])
def list_teachers(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin_user),
):
    return (
        db.query(User)
        .filter(User.role == "teacher", User.account_status == ACCOUNT_VERIFIED)
        .order_by(User.username)
        .all()
    )


@router.put("/{user_id}/classes", response_model=AccountSummary)
def assign_teacher_classes(
    user_id: int,
    payload: ClassAssignment,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin_user),
):
    account = account_or_404(db, user_id)
    classes = clean_class_list(payload.classes)
    if account.role != "teacher":
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Chỉ gán lớp phụ trách cho tài khoản giáo viên.")
    if not classes:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Vui lòng nhập ít nhất một lớp.")
    account.student_class = classes
    db.add(AccountReview(user_id=account.id, reviewer_id=admin.id, decision="assign_classes", note="", classes=classes))
    db.commit()
    db.refresh(account)
    return account


@router.get("/reviews", response_model=list[ReviewRecord])
def list_reviews(
    limit: int = 50,
    db: Session = Depends(get_db),
    reviewer: User = Depends(require_teacher_user),
):
    """Audit trail: administrators see every decision, teachers see their own."""
    query = db.query(AccountReview)
    if not is_administrator(reviewer):
        query = query.filter(AccountReview.reviewer_id == reviewer.id)
    rows = query.order_by(AccountReview.created_at.desc()).limit(min(limit, 200)).all()
    names = {
        user.id: user.username
        for user in db.query(User).filter(
            User.id.in_({row.user_id for row in rows} | {row.reviewer_id for row in rows})
        )
    }
    return [
        ReviewRecord(
            id=row.id,
            user_id=row.user_id,
            username=names.get(row.user_id, ""),
            reviewer_id=row.reviewer_id,
            reviewer=names.get(row.reviewer_id, ""),
            decision=row.decision,
            note=row.note or "",
            classes=row.classes or "",
            created_at=row.created_at,
        )
        for row in rows
    ]


# ---------------------------------------------------------------- teacher invite codes (administrators)
@router.get("/teacher-invites", response_model=list[TeacherInviteResponse])
def list_teacher_invites(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin_user),
):
    return (
        db.query(TeacherInviteCode)
        .filter(TeacherInviteCode.revoked_at.is_(None), TeacherInviteCode.expires_at > datetime.utcnow())
        .order_by(TeacherInviteCode.created_at.desc())
        .all()
    )


@router.post("/teacher-invites", response_model=TeacherInviteResponse, status_code=status.HTTP_201_CREATED)
def create_teacher_invite(
    payload: TeacherInviteRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin_user),
):
    """A code for teachers of one school; whoever signs up with it is verified and given these classes."""
    classes = invite_classes(payload.classes)
    school = chosen_school(db, payload.school_id, payload.school_name)
    invite = TeacherInviteCode(
        code=new_code(),
        school_name=school.name,
        school_id=school.id,
        classes=classes,
        created_by_id=admin.id,
        max_uses=payload.max_uses,
        expires_at=datetime.utcnow() + timedelta(days=payload.valid_days),
    )
    db.add(invite)
    db.commit()
    db.refresh(invite)
    return invite


@router.patch("/teacher-invites/{invite_id}", response_model=TeacherInviteResponse)
def update_teacher_invite(
    invite_id: int,
    payload: TeacherInviteUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin_user),
):
    """Correct the school or classes, change how many teachers may use it, extend it, or swap in a new code."""
    invite = db.query(TeacherInviteCode).filter(TeacherInviteCode.id == invite_id).first()
    if not invite or invite.revoked_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy mã mời.")
    if payload.school_id is not None or payload.school_name is not None:
        school = chosen_school(db, payload.school_id, payload.school_name or "")
        invite.school_id, invite.school_name = school.id, school.name
    if payload.classes is not None:
        invite.classes = invite_classes(payload.classes)
    if payload.max_uses is not None:
        if payload.max_uses < invite.used_count:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Mã này đã có {invite.used_count} giáo viên dùng; số lượt không thể nhỏ hơn.",
            )
        invite.max_uses = payload.max_uses
    if payload.extend_days:
        invite.expires_at = datetime.utcnow() + timedelta(days=payload.extend_days)
    elif invite.expires_at <= datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Mã mời đã hết hạn; hãy gia hạn thêm ngày.")
    if payload.new_code:
        invite.code = new_code()
    db.commit()
    db.refresh(invite)
    return invite


@router.delete("/teacher-invites/{invite_id}", status_code=status.HTTP_204_NO_CONTENT)
def revoke_teacher_invite(
    invite_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin_user),
):
    invite = db.query(TeacherInviteCode).filter(TeacherInviteCode.id == invite_id).first()
    if not invite:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy mã mời.")
    invite.revoked_at = invite.revoked_at or datetime.utcnow()
    db.commit()


# ---------------------------------------------------------------- schools (administrators)
def school_rows(db: Session) -> list[SchoolResponse]:
    counts: dict[tuple, int] = {}
    for school_id, role in db.query(User.school_id, User.role).filter(User.school_id.isnot(None)):
        counts[(school_id, role)] = counts.get((school_id, role), 0) + 1
    return [
        SchoolResponse(id=school.id, name=school.name, code=school.code,
                       teachers=counts.get((school.id, "teacher"), 0), students=counts.get((school.id, "student"), 0))
        for school in db.query(School).order_by(School.name)
    ]


@router.get("/schools", response_model=list[SchoolResponse])
def list_schools(db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    return school_rows(db)


@router.post("/schools", response_model=SchoolResponse, status_code=status.HTTP_201_CREATED)
def create_school(payload: SchoolRequest, db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    name = " ".join(payload.name.split())
    if db.query(School.id).filter(School.name == name).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Đã có trường cùng tên.")
    school = school_by_name(db, name)
    db.commit()
    return SchoolResponse(id=school.id, name=school.name, code=school.code)


@router.patch("/schools/{school_id}", response_model=SchoolResponse)
def update_school(school_id: int, payload: SchoolUpdate, db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    """Rename a school or give it a fresh code; teachers and students already in it stay."""
    school = db.query(School).filter(School.id == school_id).first()
    if school is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy trường.")
    if payload.name is not None:
        name = " ".join(payload.name.split())
        if len(name) < 3:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Vui lòng nhập tên trường.")
        if db.query(School.id).filter(School.name == name, School.id != school.id).first():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Đã có trường cùng tên.")
        school.name = name
        db.query(TeacherInviteCode).filter(TeacherInviteCode.school_id == school.id).update({"school_name": name}, synchronize_session=False)
        db.query(SchoolGoogleAccount).filter(SchoolGoogleAccount.school_id == school.id).update({"school_name": name}, synchronize_session=False)
    if payload.new_code:
        school.code = unique_code(db, School)
    db.commit()
    return next(row for row in school_rows(db) if row.id == school.id)


# ---------------------------------------------------------------- a teacher's own classes
@router.put("/my-classes", response_model=AccountSummary)
def set_my_classes(payload: MyClasses, db: Session = Depends(get_db), teacher: User = Depends(require_teacher_user)):
    """A verified teacher writes the classes they teach (inside their school); students of those classes become
    theirs to follow. Every change is logged."""
    if teacher.role != "teacher":
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Chỉ tài khoản giáo viên tự khai lớp dạy.")
    classes = clean_class_list(payload.classes)
    if any(len(name) > 50 for name in classes.split(",")):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Tên một lớp tối đa 50 kí tự.")
    if classes != (teacher.student_class or ""):
        teacher.student_class = classes
        db.add(AccountReview(user_id=teacher.id, reviewer_id=teacher.id, decision="own_classes", note="", classes=classes[:50]))
        db.commit()
        db.refresh(teacher)
    return teacher


# ---------------------------------------------------------------- forgotten passwords (administrators)
@router.post("/{user_id}/password-reset-code", response_model=PasswordResetIssued, status_code=status.HTTP_201_CREATED)
def issue_password_reset_code(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin_user),
):
    """A one-time code, shown once, that the person enters on "Quên mật khẩu" to choose a new password.
    Hand it over in person or by phone, after checking who is asking. A new code cancels earlier ones."""
    account = account_or_404(db, user_id)
    if account.id == admin.id or is_administrator(account):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Tài khoản quản trị viên đổi mật khẩu trong mục Tài khoản của mình.",
        )
    now = datetime.utcnow()
    db.query(PasswordResetCode).filter(
        PasswordResetCode.user_id == account.id, PasswordResetCode.used_at.is_(None)
    ).update({"used_at": now}, synchronize_session=False)
    code = new_code()
    expires_at = now + timedelta(hours=RESET_CODE_HOURS)
    db.add(PasswordResetCode(user_id=account.id, code_hash=hash_reset_code(code), created_by_id=admin.id, expires_at=expires_at))
    db.add(AccountReview(user_id=account.id, reviewer_id=admin.id, decision="password_code", note="", classes=account.student_class or ""))
    db.commit()
    return {"username": account.username, "code": code, "expires_at": expires_at}


# ---------------------------------------------------------------- school Google accounts (administrators)
class GoogleEntryRequest(BaseModel):
    entry: str = Field(min_length=4, max_length=150)
    school_name: str = Field(default="", max_length=150)
    school_id: int | None = None
    classes: str = Field(default="", max_length=255)


class GoogleEntryResponse(BaseModel):
    id: int
    entry: str
    school_name: str
    classes: str

    class Config:
        from_attributes = True


@router.get("/google-accounts")
def list_google_accounts(db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    rows = db.query(SchoolGoogleAccount).order_by(SchoolGoogleAccount.school_name, SchoolGoogleAccount.entry).all()
    return {"enabled": google_enabled(), "items": [GoogleEntryResponse.model_validate(row) for row in rows]}


@router.post("/google-accounts", response_model=GoogleEntryResponse, status_code=status.HTTP_201_CREATED)
def add_google_account(payload: GoogleEntryRequest, db: Session = Depends(get_db), admin: User = Depends(require_admin_user)):
    entry = normalise_entry(payload.entry)
    if db.query(SchoolGoogleAccount).filter(SchoolGoogleAccount.entry == entry).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Đã có trong danh sách.")
    school = chosen_school(db, payload.school_id, payload.school_name)
    row = SchoolGoogleAccount(
        entry=entry,
        school_name=school.name,
        school_id=school.id,
        classes=clean_class_list(payload.classes),
        created_by_id=admin.id,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/google-accounts/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_google_account(entry_id: int, db: Session = Depends(get_db), _admin: User = Depends(require_admin_user)):
    db.query(SchoolGoogleAccount).filter(SchoolGoogleAccount.id == entry_id).delete(synchronize_session=False)
    db.commit()

