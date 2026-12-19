"""Turns CV events into alerts with a workflow status.

An event that repeats a problem whose alert is still open is merged into that alert instead of opening another one.
"""

import secrets
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Alert, AlertAction, AlertRepeat
from .cv import parse_time
from .tanks import ensure_tanks

OPEN = ("new", "ack")

# CV event types that become alerts.
ALERT_TYPES = ("overflow", "foreign_object", "foam_high", "water_colour_change", "source_offline", "zone_intrusion")


def _problem(source_id: str, event_type: str, result: dict) -> tuple:
    """Events with the same key are the same problem: same camera, type, tank and zone (and the same new colour)."""
    return source_id, event_type, result.get("tank_id"), result.get("zone_id"), result.get("to")


async def _open_alerts(db: AsyncSession, source_ids: set[str]) -> dict[tuple, Alert]:
    """The open alert of each problem; the most recent one when there are several."""
    rows = await db.scalars(
        select(Alert).where(Alert.source_id.in_(source_ids), Alert.status.in_(OPEN)).order_by(Alert.last_occurred_at)
    )
    return {_problem(alert.source_id, alert.event_type, alert.result): alert for alert in rows}


async def ingest_events(db: AsyncSession, events: list[dict]) -> list[Alert]:
    """Store the alert-worthy events not seen before and return the new alerts.

    A repeat of an open alert only updates its count and last time. Its event_id is kept, because the worker reads
    recent events again: without it, the repeat would come back as a new alert once the open one is resolved.
    A source_recovered closes the open offline alert.
    """
    if not events:
        return []
    source_ids = {event["source_id"] for event in events}
    tanks = await ensure_tanks(db, source_ids)
    ids = [event["event_id"] for event in events]
    known = set((await db.scalars(select(Alert.event_id).where(Alert.event_id.in_(ids)))).all())
    known |= set((await db.scalars(select(AlertRepeat.event_id).where(AlertRepeat.event_id.in_(ids)))).all())
    open_alerts = await _open_alerts(db, source_ids)
    created = []
    for event in sorted(events, key=lambda item: item["occurred_at"]):
        event_type, source_id = event["event_type"], event["source_id"]
        if event_type == "source_recovered":
            await resolve_offline(db, source_id)
            open_alerts.pop(_problem(source_id, "source_offline", {}), None)
            continue
        if event["event_id"] in known or event_type not in ALERT_TYPES:
            continue
        if event_type == "water_colour_change" and not tanks[source_id].colour_alerts:
            continue
        known.add(event["event_id"])
        result, occurred_at = event.get("result") or {}, parse_time(event["occurred_at"])
        problem = _problem(source_id, event_type, result)
        if (alert := open_alerts.get(problem)) is not None:
            db.add(AlertRepeat(event_id=event["event_id"], alert_id=alert.event_id, occurred_at=occurred_at))
            alert.repeat_count += 1
            alert.last_occurred_at = max(alert.last_occurred_at, occurred_at)
            continue
        alert = Alert(
            event_id=event["event_id"],
            source_id=source_id,
            event_type=event_type,
            occurred_at=occurred_at,
            last_occurred_at=occurred_at,
            repeat_count=0,
            result=result,
            evidence_path=event.get("evidence_path"),
            evidence_clip=event.get("evidence_clip"),
            status="new",
        )
        db.add(alert)
        await db.flush()  # its timeline entry and repeats reference it
        db.add(AlertAction(event_id=alert.event_id, action="created"))
        open_alerts[problem] = alert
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
        last_occurred_at=at,
        result=result,
        image=image,
        status="new",
    )
