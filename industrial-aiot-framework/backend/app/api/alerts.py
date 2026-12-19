"""Alert inbox and workflow: new -> ack -> resolved / false_alarm, with a timeline of actions."""

import uuid
from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, or_, select

from ..database import Session
from ..models import ALERT_STATUSES, Alert, AlertAction, AlertRepeat
from ..security import Identity, authenticated, editor

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])
StatusFilter = Literal["open", "all", "new", "ack", "resolved", "false_alarm"]


class UserRef(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    display_name: str


class AlertRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    event_id: str
    source_id: str
    event_type: str
    occurred_at: datetime
    last_occurred_at: datetime
    repeat_count: int
    repeat_event_ids: list[str] = []  # only the requested `event_ids` that were merged into this alert
    result: dict
    evidence_path: str | None
    evidence_clip: str | None
    has_image: bool = False
    status: str
    assignee: UserRef | None
    updated_at: datetime


class ActionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    action: str
    note: str | None
    user: UserRef | None
    created_at: datetime


class AlertDetail(AlertRead):
    actions: list[ActionRead]


class AlertPage(BaseModel):
    items: list[AlertRead]
    total: int
    counts: dict[str, int]


class AlertUpdate(BaseModel):
    status: Literal["new", "ack", "resolved", "false_alarm"]
    note: str | None = Field(None, max_length=1000)

    @field_validator("note", mode="before")
    @classmethod
    def blank_to_none(cls, value):
        return value.strip() or None if isinstance(value, str) else value


class NoteInput(BaseModel):
    note: str = Field(min_length=1, max_length=1000)


ACTION_FOR_STATUS = {"new": "reopen", "ack": "ack", "resolved": "resolved", "false_alarm": "false_alarm"}


def _read(alert: Alert, has_image: bool) -> AlertRead:
    item = AlertRead.model_validate(alert)
    item.has_image = has_image
    return item


async def _load(db, event_id: str) -> tuple[Alert, bool]:
    row = (await db.execute(select(Alert, Alert.image.is_not(None)).where(Alert.event_id == event_id))).first()
    if row is None:
        raise HTTPException(404, "Không tìm thấy cảnh báo.")
    return row[0], row[1]


async def _detail(db, event_id: str) -> AlertDetail:
    alert, has_image = await _load(db, event_id)
    actions = (
        await db.scalars(
            select(AlertAction).where(AlertAction.event_id == event_id).order_by(AlertAction.created_at)
        )
    ).all()
    return AlertDetail(
        **_read(alert, has_image).model_dump(), actions=[ActionRead.model_validate(a) for a in actions]
    )


@router.get("", response_model=AlertPage)
async def list_alerts(
    status: StatusFilter = "open",
    source_id: str | None = Query(None, max_length=100),
    event_type: str | None = Query(None, max_length=40),
    event_ids: str | None = Query(None, max_length=10000, description="Comma-separated CV event ids"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    identity: Identity = Depends(authenticated),
):
    scope = []
    if source_id:
        scope.append(Alert.source_id == source_id)
    if event_type:
        scope.append(Alert.event_type == event_type)
    wanted = [value for value in (event_ids or "").split(",") if value][:200]
    if wanted:
        merged = select(AlertRepeat.alert_id).where(AlertRepeat.event_id.in_(wanted))
        scope.append(or_(Alert.event_id.in_(wanted), Alert.event_id.in_(merged)))
    by_status = {"open": Alert.status.in_(("new", "ack")), "all": None}.get(status, Alert.status == status)
    filters = scope + ([by_status] if by_status is not None else [])
    async with Session() as db:
        counts = dict((await db.execute(select(Alert.status, func.count()).where(*scope).group_by(Alert.status))).all())
        total = await db.scalar(select(func.count()).select_from(Alert).where(*filters))
        rows = (
            await db.execute(
                select(Alert, Alert.image.is_not(None))
                .where(*filters)
                .order_by(Alert.last_occurred_at.desc())
                .limit(limit)
                .offset(offset)
            )
        ).all()
        repeats: dict[str, list[str]] = {}
        if wanted:
            found = select(AlertRepeat.alert_id, AlertRepeat.event_id).where(AlertRepeat.event_id.in_(wanted))
            for alert_id, event_id in (await db.execute(found)).all():
                repeats.setdefault(alert_id, []).append(event_id)
    items = [_read(alert, has_image) for alert, has_image in rows]
    for item in items:
        item.repeat_event_ids = repeats.get(item.event_id, [])
    return AlertPage(
        items=items,
        total=total or 0,
        counts={name: counts.get(name, 0) for name in ALERT_STATUSES},
    )


@router.get("/{event_id}", response_model=AlertDetail)
async def get_alert(event_id: str, identity: Identity = Depends(authenticated)):
    """Alert of a CV event; for an event merged into another alert, that alert."""
    async with Session() as db:
        merged_into = await db.scalar(select(AlertRepeat.alert_id).where(AlertRepeat.event_id == event_id))
        return await _detail(db, merged_into or event_id)


@router.get("/{event_id}/image")
async def get_alert_image(event_id: str, identity: Identity = Depends(authenticated)):
    async with Session() as db:
        image = await db.scalar(select(Alert.image).where(Alert.event_id == event_id))
    if not image:
        raise HTTPException(404, "Cảnh báo này không có ảnh.")
    return Response(image, media_type="image/jpeg", headers={"Cache-Control": "private, max-age=86400"})


@router.patch("/{event_id}", response_model=AlertDetail)
async def update_alert(event_id: str, data: AlertUpdate, identity: Identity = Depends(editor)):
    async with Session() as db:
        alert, _ = await _load(db, event_id)
        alert.status = data.status
        if data.status == "new":
            alert.assignee_id = None
        elif data.status == "ack" or alert.assignee_id is None:
            alert.assignee_id = identity.user.id
        db.add(
            AlertAction(
                event_id=event_id, user_id=identity.user.id, action=ACTION_FOR_STATUS[data.status], note=data.note
            )
        )
        await db.commit()
        db.expire_all()
        return await _detail(db, event_id)


@router.post("/{event_id}/notes", response_model=AlertDetail, status_code=201)
async def add_note(event_id: str, data: NoteInput, identity: Identity = Depends(editor)):
    async with Session() as db:
        await _load(db, event_id)
        db.add(AlertAction(event_id=event_id, user_id=identity.user.id, action="note", note=data.note.strip()))
        await db.commit()
        db.expire_all()
        return await _detail(db, event_id)
