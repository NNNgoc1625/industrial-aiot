"""Turns CV events into alerts with a workflow status. One alert per CV event_id."""

import secrets
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Alert, AlertAction
from .cv import parse_time
from .tanks import ensure_tanks

OPEN = ("new", "ack")

# CV event types that become alerts.
ALERT_TYPES = ("overflow", "foreign_object", "foam_high", "water_colour_change", "source_offline", "zone_intrusion")


async def ingest_events(db: AsyncSession, events: list[dict]) -> list[Alert]:
    """Store the alert-worthy events not seen before; a source_recovered closes the open offline alert."""
    if not events:
        return []
    tanks = await ensure_tanks(db, {event["source_id"] for event in events})
    ids = [event["event_id"] for event in events]
    known = set((await db.scalars(select(Alert.event_id).where(Alert.event_id.in_(ids)))).all())
    created = []
    for event in sorted(events, key=lambda item: item["occurred_at"]):
        event_type, source_id = event["event_type"], event["source_id"]
        if event_type == "source_recovered":
            await resolve_offline(db, source_id)
            continue
        if event["event_id"] in known or event_type not in ALERT_TYPES:
            continue
        if event_type == "water_colour_change" and not tanks[source_id].colour_alerts:
            continue
        alert = Alert(
            event_id=event["event_id"],
            source_id=source_id,
            event_type=event_type,
            occurred_at=parse_time(event["occurred_at"]),
            result=event.get("result") or {},
            evidence_path=event.get("evidence_path"),
            evidence_clip=event.get("evidence_clip"),
            status="new",
        )
        db.add(alert)
        db.add(AlertAction(event_id=alert.event_id, action="created"))
        known.add(alert.event_id)
        created.append(alert)
    return created


async def resolve_offline(db: AsyncSession, source_id: str) -> None:
    open_ids = (
        await db.scalars(
            select(Alert.event_id).where(
                Alert.source_id == source_id, Alert.event_type == "source_offline", Alert.status.in_(OPEN)
            )
        )
    ).all()
    if not open_ids:
        return
    await db.execute(update(Alert).where(Alert.event_id.in_(open_ids)).values(status="resolved"))
    for event_id in open_ids:
        db.add(AlertAction(event_id=event_id, action="resolved", note="Camera đã kết nối lại."))


async def has_open_foam_alert(db: AsyncSession, source_id: str) -> bool:
    return (
        await db.scalar(
            select(Alert.event_id)
            .where(Alert.source_id == source_id, Alert.event_type == "foam_high", Alert.status.in_(OPEN))
            .limit(1)
        )
    ) is not None


def new_foam_alert(source_id: str, at: datetime, result: dict, image: bytes | None) -> Alert:
    event_id = f"{source_id}-{at.strftime('%Y%m%dT%H%M%S')}-foam-{secrets.token_hex(3)}"
    return Alert(
        event_id=event_id,
        source_id=source_id,
        event_type="foam_high",
        occurred_at=at,
        result=result,
        image=image,
        status="new",
    )
