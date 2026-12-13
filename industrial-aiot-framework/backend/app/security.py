import hashlib
import secrets
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, Request, Response, Security
from fastapi.security import APIKeyCookie
from pwdlib import PasswordHash
from sqlalchemy import select

from .config import get_settings
from .database import Session
from .models import AuthSession, User

settings = get_settings()
passwords = PasswordHash.recommended()
DUMMY_PASSWORD_HASH = passwords.hash(secrets.token_urlsafe(32))
ACCESS_COOKIE = "aiot_access"
REFRESH_COOKIE = "aiot_refresh"
CSRF_COOKIE = "aiot_csrf"
access_cookie = APIKeyCookie(name=ACCESS_COOKIE, auto_error=False)


def now() -> datetime:
    return datetime.now(timezone.utc)


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def issue_token(user_id: uuid.UUID, session_id: uuid.UUID, token_type: str, expires: datetime) -> str:
    return jwt.encode(
        {
            "sub": str(user_id),
            "sid": str(session_id),
            "typ": token_type,
            "jti": str(uuid.uuid4()),
            "iat": now(),
            "exp": expires,
            "iss": "aiot-backend",
            "aud": "aiot-web",
        },
        settings.jwt_secret_key.get_secret_value(),
        algorithm="HS256",
    )


def decode_token(token: str | None, token_type: str) -> dict:
    try:
        if not token:
            raise ValueError("missing cookie")
        claims = jwt.decode(
            token,
            settings.jwt_secret_key.get_secret_value(),
            algorithms=["HS256"],
            issuer="aiot-backend",
            audience="aiot-web",
            options={"require": ["sub", "sid", "typ", "jti", "iat", "exp"]},
        )
        if claims["typ"] != token_type:
            raise ValueError("wrong token type")
        claims["user_id"] = uuid.UUID(claims["sub"])
        claims["session_id"] = uuid.UUID(claims["sid"])
        return claims
    except (jwt.InvalidTokenError, ValueError, TypeError, KeyError, AttributeError) as exc:
        raise HTTPException(401, "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.") from exc


def set_cookies(response: Response, user: User, session: AuthSession, refresh: str, csrf: str) -> None:
    remaining = max(0, int((session.expires_at - now()).total_seconds()))
    lifetime = min(settings.access_token_minutes * 60, remaining)
    access = issue_token(user.id, session.id, "access", now() + timedelta(seconds=lifetime))
    common = {"secure": settings.cookie_secure, "samesite": "lax"}
    response.set_cookie(ACCESS_COOKIE, access, max_age=lifetime, httponly=True, path="/api", **common)
    response.set_cookie(REFRESH_COOKIE, refresh, max_age=remaining, httponly=True, path="/api/auth", **common)
    response.set_cookie(CSRF_COOKIE, csrf, max_age=remaining, httponly=False, path="/", **common)
    response.headers["Cache-Control"] = "no-store"


def clear_cookies(response: Response) -> None:
    for name, path in ((ACCESS_COOKIE, "/api"), (REFRESH_COOKIE, "/api/auth"), (CSRF_COOKIE, "/")):
        response.delete_cookie(
            name, path=path, secure=settings.cookie_secure, httponly=name != CSRF_COOKIE, samesite="lax"
        )
    response.headers["Cache-Control"] = "no-store"


def check_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin and origin not in settings.allowed_origins:
        raise HTTPException(403, "Nguồn yêu cầu không được phép.")


def check_csrf(request: Request, session: AuthSession) -> str:
    check_origin(request)
    cookie, header = request.cookies.get(CSRF_COOKIE), request.headers.get("x-csrf-token")
    if not cookie or not header or not secrets.compare_digest(cookie, header):
        raise HTTPException(403, "Mã bảo vệ yêu cầu không hợp lệ. Hãy tải lại trang.")
    if not secrets.compare_digest(digest(header), session.csrf_token_hash):
        raise HTTPException(403, "Mã bảo vệ phiên đăng nhập không hợp lệ.")
    return cookie


@dataclass
class Identity:
    user: User
    session: AuthSession


def validate_identity(user: User, session: AuthSession) -> None:
    if not user.is_active or session.revoked_at is not None or session.expires_at <= now():
        raise HTTPException(401, "Phiên đăng nhập không còn hoạt động.")


async def authenticated(token: str | None = Security(access_cookie)) -> Identity:
    claims = decode_token(token, "access")
    # Close the DB session before streaming evidence to avoid holding a connection for a video.
    async with Session() as db:
        row = (
            await db.execute(
                select(User, AuthSession)
                .join(AuthSession, AuthSession.user_id == User.id)
                .where(User.id == claims["user_id"], AuthSession.id == claims["session_id"])
            )
        ).first()
        if row is None:
            raise HTTPException(401, "Phiên đăng nhập không tồn tại.")
        user, session = row
        validate_identity(user, session)
        return Identity(user, session)


async def administrator(identity: Identity = Depends(authenticated)) -> Identity:
    if identity.user.role != "admin":
        raise HTTPException(403, "Chỉ quản trị viên được thực hiện thao tác này.")
    return identity


async def editor(request: Request, identity: Identity = Depends(authenticated)) -> Identity:
    """Any signed-in user, for a state-changing request (CSRF checked)."""
    check_csrf(request, identity.session)
    return identity


async def admin_editor(request: Request, identity: Identity = Depends(administrator)) -> Identity:
    """An administrator, for a state-changing request (CSRF checked)."""
    check_csrf(request, identity.session)
    return identity
