import secrets
import uuid
from datetime import timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pwdlib.exceptions import UnknownHashError
from sqlalchemy import func, or_, select, update
from sqlalchemy.exc import IntegrityError
from starlette.concurrency import run_in_threadpool
from starlette.responses import JSONResponse

from .database import Session
from .models import AuthSession, User
from .schemas import LoginInput, UserCreate, UserPage, UserRead
from .security import (
    DUMMY_PASSWORD_HASH,
    REFRESH_COOKIE,
    Identity,
    administrator,
    authenticated,
    check_csrf,
    check_origin,
    clear_cookies,
    decode_token,
    digest,
    issue_token,
    now,
    passwords,
    set_cookies,
    settings,
    validate_identity,
)

router = APIRouter(prefix="/api")


@router.post("/auth/login", response_model=UserRead, tags=["Authentication"])
async def login(data: LoginInput, request: Request, response: Response):
    check_origin(request)
    async with Session() as db:
        user = await db.scalar(select(User).where(User.email == str(data.email)))
        try:
            valid = await run_in_threadpool(
                passwords.verify, data.password, user.password_hash if user else DUMMY_PASSWORD_HASH
            )
        except (UnknownHashError, ValueError):
            valid = False
        if not user or not valid or not user.is_active:
            raise HTTPException(401, "Email hoặc mật khẩu không đúng.")
        session = AuthSession(
            id=uuid.uuid4(),
            user_id=user.id,
            expires_at=now() + timedelta(days=settings.refresh_token_days),
            user_agent=(request.headers.get("user-agent") or "")[:300] or None,
        )
        csrf = secrets.token_urlsafe(32)
        refresh = issue_token(user.id, session.id, "refresh", session.expires_at)
        session.refresh_token_hash = digest(refresh)
        session.csrf_token_hash = digest(csrf)
        db.add(session)
        await db.commit()
        set_cookies(response, user, session, refresh, csrf)
        return user


@router.post("/auth/refresh", response_model=UserRead, tags=["Authentication"])
async def refresh_session(request: Request, response: Response):
    check_origin(request)
    try:
        claims = decode_token(request.cookies.get(REFRESH_COOKIE), "refresh")
        async with Session() as db:
            row = (
                await db.execute(
                    select(User, AuthSession)
                    .join(AuthSession, AuthSession.user_id == User.id)
                    .where(User.id == claims["user_id"], AuthSession.id == claims["session_id"])
                    .with_for_update(of=AuthSession)
                )
            ).first()
            if row is None:
                raise HTTPException(401, "Phiên đăng nhập không tồn tại.")
            user, session = row
            validate_identity(user, session)
            csrf = check_csrf(request, session)
            if not secrets.compare_digest(session.refresh_token_hash, digest(request.cookies[REFRESH_COOKIE])):
                raise HTTPException(401, "Refresh token không còn hợp lệ.")
            token = issue_token(user.id, session.id, "refresh", session.expires_at)
            session.refresh_token_hash = digest(token)
            await db.commit()
            set_cookies(response, user, session, token, csrf)
            return user
    except HTTPException as error:
        if error.status_code != 401:
            raise
        denied = JSONResponse({"detail": error.detail}, status_code=401)
        clear_cookies(denied)
        return denied


@router.get("/auth/me", response_model=UserRead, tags=["Authentication"])
async def me(response: Response, identity: Identity = Depends(authenticated)):
    response.headers["Cache-Control"] = "no-store"
    return identity.user


@router.post("/auth/logout", status_code=204, tags=["Authentication"])
async def logout(request: Request, identity: Identity = Depends(authenticated)):
    check_csrf(request, identity.session)
    async with Session() as db:
        await db.execute(update(AuthSession).where(AuthSession.id == identity.session.id).values(revoked_at=now()))
        await db.commit()
    response = Response(status_code=204)
    clear_cookies(response)
    return response


@router.get("/users", response_model=UserPage, tags=["Users"])
async def list_users(
    response: Response,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    q: str | None = Query(None, max_length=100),
    role: Literal["admin", "operator"] | None = None,
    active: bool | None = None,
    identity: Identity = Depends(administrator),
):
    filters = []
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        filters.append(or_(User.display_name.ilike(pattern), User.email.ilike(pattern)))
    if role:
        filters.append(User.role == role)
    if active is not None:
        filters.append(User.is_active == active)
    async with Session() as db:
        total = await db.scalar(select(func.count()).select_from(User).where(*filters))
        users = (
            await db.scalars(
                select(User).where(*filters).order_by(User.created_at.desc(), User.id).limit(limit).offset(offset)
            )
        ).all()
        response.headers["Cache-Control"] = "no-store"
        return UserPage(
            items=[UserRead.model_validate(user) for user in users], total=total, limit=limit, offset=offset
        )


@router.post("/users", response_model=UserRead, status_code=201, tags=["Users"])
async def create_user(
    data: UserCreate, request: Request, response: Response, identity: Identity = Depends(administrator)
):
    check_csrf(request, identity.session)
    hashed = await run_in_threadpool(passwords.hash, data.password)
    user = User(display_name=data.display_name, email=str(data.email), password_hash=hashed, role=data.role)
    async with Session() as db:
        db.add(user)
        try:
            await db.commit()
        except IntegrityError as exc:
            await db.rollback()
            if await db.scalar(select(User.id).where(User.email == str(data.email))):
                raise HTTPException(409, "Email này đã được sử dụng.") from exc
            raise
        await db.refresh(user)
        response.headers["Cache-Control"] = "no-store"
        return user
