"""The signed-in user's own account: change password, list and revoke login sessions."""

import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Response
from pwdlib.exceptions import UnknownHashError
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, update
from starlette.concurrency import run_in_threadpool

from ..database import Session
from ..models import AuthSession, User
from ..security import Identity, authenticated, editor, now, passwords

router = APIRouter(prefix="/api/auth", tags=["Account"])


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=10, max_length=128)


class SessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    user_agent: str | None
    created_at: datetime
    expires_at: datetime
    current: bool = False


def _active(user_id: uuid.UUID):
    return (AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None), AuthSession.expires_at > now())


async def revoke_sessions(db, user_id: uuid.UUID, keep: uuid.UUID | None = None) -> None:
    filters = [AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None)]
    if keep is not None:
        filters.append(AuthSession.id != keep)
    await db.execute(update(AuthSession).where(*filters).values(revoked_at=now()))


@router.post("/change-password", status_code=204)
async def change_password(data: PasswordChange, identity: Identity = Depends(editor)):
    try:
        valid = await run_in_threadpool(passwords.verify, data.current_password, identity.user.password_hash)
    except (UnknownHashError, ValueError):
        valid = False
    if not valid:
        raise HTTPException(400, "Mật khẩu hiện tại không đúng.")
    hashed = await run_in_threadpool(passwords.hash, data.new_password)
    async with Session() as db:
        await db.execute(update(User).where(User.id == identity.user.id).values(password_hash=hashed))
        await revoke_sessions(db, identity.user.id, keep=identity.session.id)
        await db.commit()
    return Response(status_code=204)


@router.get("/sessions", response_model=list[SessionRead])
async def list_sessions(response: Response, identity: Identity = Depends(authenticated)):
    async with Session() as db:
        rows = (
            await db.scalars(
                select(AuthSession).where(*_active(identity.user.id)).order_by(AuthSession.created_at.desc())
            )
        ).all()
    response.headers["Cache-Control"] = "no-store"
    items = [SessionRead.model_validate(row) for row in rows]
    for item in items:
        item.current = item.id == identity.session.id
    return items


@router.delete("/sessions/{session_id}", status_code=204)
async def revoke_session(session_id: uuid.UUID, identity: Identity = Depends(editor)):
    if session_id == identity.session.id:
        raise HTTPException(400, "Dùng Đăng xuất để kết thúc phiên đang dùng.")
    async with Session() as db:
        result = await db.execute(
            update(AuthSession)
            .where(AuthSession.id == session_id, *_active(identity.user.id))
            .values(revoked_at=now())
        )
        await db.commit()
    if result.rowcount == 0:
        raise HTTPException(404, "Không tìm thấy phiên đăng nhập.")
    return Response(status_code=204)


@router.post("/sessions/revoke-others", status_code=204)
async def revoke_other_sessions(identity: Identity = Depends(editor)):
    async with Session() as db:
        await revoke_sessions(db, identity.user.id, keep=identity.session.id)
        await db.commit()
    return Response(status_code=204)
