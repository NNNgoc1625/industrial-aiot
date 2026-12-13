"""Administrator actions on other accounts: rename, change role, lock/unlock, reset password."""

import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import func, select
from starlette.concurrency import run_in_threadpool

from ..database import Session
from ..models import User
from ..schemas import UserRead
from ..security import Identity, admin_editor, passwords
from .account import revoke_sessions

router = APIRouter(prefix="/api/users", tags=["Users"])


class UserUpdate(BaseModel):
    display_name: str | None = Field(None, min_length=1, max_length=100)
    role: Literal["admin", "operator"] | None = None
    is_active: bool | None = None

    @field_validator("display_name", mode="before")
    @classmethod
    def trim(cls, value):
        return value.strip() if isinstance(value, str) else value


class PasswordReset(BaseModel):
    password: str = Field(min_length=10, max_length=128)


async def _target(db, user_id: uuid.UUID) -> User:
    user = await db.get(User, user_id)
    if user is None:
        raise HTTPException(404, "Không tìm thấy tài khoản.")
    return user


@router.patch("/{user_id}", response_model=UserRead)
async def update_user(user_id: uuid.UUID, data: UserUpdate, identity: Identity = Depends(admin_editor)):
    if user_id == identity.user.id and (data.role is not None or data.is_active is not None):
        raise HTTPException(400, "Không thể tự đổi vai trò hoặc tự khóa tài khoản của mình.")
    async with Session() as db:
        user = await _target(db, user_id)
        loses_admin = user.role == "admin" and user.is_active and (data.role == "operator" or data.is_active is False)
        if loses_admin:
            admins = await db.scalar(
                select(func.count()).select_from(User).where(User.role == "admin", User.is_active.is_(True))
            )
            if admins <= 1:
                raise HTTPException(400, "Phải còn ít nhất một quản trị viên đang hoạt động.")
        for key, value in data.model_dump(exclude_none=True).items():
            setattr(user, key, value)
        if data.is_active is False:
            await revoke_sessions(db, user.id)
        await db.commit()
        await db.refresh(user)
        return user


@router.post("/{user_id}/reset-password", status_code=204)
async def reset_password(user_id: uuid.UUID, data: PasswordReset, identity: Identity = Depends(admin_editor)):
    hashed = await run_in_threadpool(passwords.hash, data.password)
    async with Session() as db:
        user = await _target(db, user_id)
        user.password_hash = hashed
        if user.id != identity.user.id:
            await revoke_sessions(db, user.id)
        await db.commit()
    return Response(status_code=204)
