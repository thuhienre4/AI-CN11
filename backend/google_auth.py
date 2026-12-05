"""Checks a Google Sign-In credential (an ID token) and whether its address belongs to a school.

Google vouches that the person controls the address; the school list says the address is the school's.
Verification uses Google's tokeninfo endpoint, so no extra library is needed."""

import logging

import httpx
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from config import settings
from models import SchoolGoogleAccount

logger = logging.getLogger("enginelab")

TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo"
GOOGLE_ISSUERS = {"accounts.google.com", "https://accounts.google.com"}
# Addresses anyone can create: only a full address of such a service may be listed, never the whole service
PUBLIC_DOMAINS = {"gmail.com", "googlemail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "live.com",
                  "edu.vn", "gov.vn", "com.vn", "vn"}


def google_enabled() -> bool:
    return bool(settings.google_client_id)


def fetch_token_info(credential: str) -> dict:
    """Google's own reading of the token (signature, expiry); a separate function so tests can replace it."""
    try:
        response = httpx.get(TOKENINFO_URL, params={"id_token": credential}, timeout=10)
    except httpx.HTTPError as exc:
        logger.warning("Google tokeninfo unreachable: %s", exc.__class__.__name__)
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Chưa kết nối được Google. Thử lại sau.") from exc
    if response.status_code != 200:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Phiên đăng nhập Google không hợp lệ hoặc đã hết hạn. Hãy bấm lại nút Google.")
    return response.json()


def verified_google_email(credential: str) -> tuple[str, str]:
    """The confirmed address and its hosted domain (Google Workspace), from a credential made for this app."""
    if not google_enabled():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Trường chưa bật xác minh bằng Google.")
    info = fetch_token_info(credential)
    if info.get("aud") != settings.google_client_id or info.get("iss") not in GOOGLE_ISSUERS:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Phiên đăng nhập Google không dành cho EngineLab.")
    if str(info.get("email_verified")).lower() != "true" or not info.get("email"):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Google chưa xác nhận địa chỉ email này.")
    return info["email"].strip().lower(), (info.get("hd") or "").strip().lower()


def school_for(db: Session, email: str, hosted_domain: str) -> SchoolGoogleAccount | None:
    """An exact listed address wins; otherwise a listed school domain (the address's domain or a parent of it)."""
    entries = db.query(SchoolGoogleAccount).all()
    exact = next((item for item in entries if item.entry == email), None)
    if exact:
        return exact
    domain = email.rsplit("@", 1)[-1]
    for item in entries:
        if "@" in item.entry:
            continue
        if domain == item.entry or domain.endswith("." + item.entry) or hosted_domain == item.entry:
            return item
    return None


def normalise_entry(raw: str) -> str:
    entry = raw.strip().lower().lstrip("@")
    if "@" in entry:
        name, _, domain = entry.partition("@")
        if not name or "." not in domain:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Địa chỉ email không hợp lệ.")
        return entry
    if "." not in entry or entry in PUBLIC_DOMAINS or " " in entry:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "Hãy nhập tên miền riêng của trường (ví dụ nguyenhue.edu.vn). Với Gmail thường, nhập từng địa chỉ đầy đủ.",
        )
    return entry
