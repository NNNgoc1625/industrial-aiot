"""Repeats of a problem are merged into its open alert."""

from datetime import datetime, timedelta, timezone

import pytest
from app.api import alerts as alerts_api
from app.models import Alert, AlertRepeat
from app.services import worker as worker_module
from app.services.alert_store import ingest_events
from app.services.worker import Worker
from sqlalchemy import select

pytestmark = pytest.mark.anyio
START = datetime(2026, 1, 1, tzinfo=timezone.utc)


def event(event_id, seconds=0, source="tank1", kind="overflow", **result):
    if kind == "overflow":
        result.setdefault("zone_id", "wall")
    at = (START + timedelta(seconds=seconds)).isoformat()
    return {"event_id": event_id, "source_id": source, "event_type": kind, "occurred_at": at, "result": result}


async def alerts(db) -> list[Alert]:
    return list((await db.scalars(select(Alert).order_by(Alert.occurred_at, Alert.event_id))).all())


async def set_status(db, event_id, status):
    (await db.get(Alert, event_id)).status = status
    await db.commit()


@pytest.mark.parametrize("status", ["new", "ack"])
async def test_repeats_join_the_open_alert(db, status):
    await ingest_events(db, [event("a", 0)])
    await set_status(db, "a", status)
    assert await ingest_events(db, [event("b", 30), event("c", 60)]) == []
    await db.commit()
    [alert] = await alerts(db)
    assert (alert.event_id, alert.status, alert.repeat_count) == ("a", status, 2)
    assert alert.occurred_at == START
    assert alert.last_occurred_at == START + timedelta(seconds=60)


async def test_repeats_in_one_batch_are_merged(db):
    await ingest_events(db, [event("c", 60), event("a", 0), event("b", 30)])
    await db.commit()
    [alert] = await alerts(db)
    assert (alert.event_id, alert.repeat_count) == ("a", 2)


async def test_reading_the_same_events_again_changes_nothing(db):
    events = [event("a", 0), event("b", 30)]
    for _ in range(3):
        await ingest_events(db, events)
        await db.commit()
    [alert] = await alerts(db)
    assert alert.repeat_count == 1


@pytest.mark.parametrize("status", ["resolved", "false_alarm"])
async def test_closing_an_alert_does_not_bring_old_repeats_back(db, status):
    events = [event("a", 0), event("b", 30)]
    await ingest_events(db, events)
    await set_status(db, "a", status)
    assert await ingest_events(db, events) == []  # the worker reads the last 60 s again
    [created] = await ingest_events(db, [*events, event("c", 60)])
    assert (created.event_id, created.repeat_count) == ("c", 0)


async def test_different_problems_stay_separate(db):
    await ingest_events(
        db,
        [
            event("a", 0),
            event("other-camera", 1, source="tank2"),
            event("other-zone", 2, zone_id="drain"),
            event("other-tank", 3, tank_id="B"),
            event("other-type", 4, kind="foreign_object", zone_id="wall"),
            event("yellow", 5, kind="water_colour_change", to="yellow"),
            event("black", 6, kind="water_colour_change", to="black"),
        ],
    )
    await db.commit()
    found = await alerts(db)
    assert len(found) == 7 and all(alert.repeat_count == 0 for alert in found)


async def test_a_camera_lost_again_after_recovering_is_a_new_alert(db):
    await ingest_events(
        db,
        [
            event("off1", 0, kind="source_offline"),
            event("on", 10, kind="source_recovered"),
            event("off2", 20, kind="source_offline"),
        ],
    )
    await db.commit()
    assert [(a.event_id, a.status) for a in await alerts(db)] == [("off1", "resolved"), ("off2", "new")]


async def test_api_finds_the_alert_of_a_merged_event(db, session_factory, monkeypatch):
    monkeypatch.setattr(alerts_api, "Session", session_factory)
    await ingest_events(db, [event("a", 0), event("b", 30), event("x", 10, source="tank2")])
    await db.commit()

    async def listing(event_ids=None):
        return await alerts_api.list_alerts(
            status="all", source_id=None, event_type=None, event_ids=event_ids, limit=50, offset=0, identity=None
        )

    page = await listing("b")
    assert [(item.event_id, item.repeat_event_ids) for item in page.items] == [("a", ["b"])]
    # Ordered by the last occurrence: a (30 s) before x (10 s).
    assert [(item.event_id, item.repeat_count) for item in (await listing()).items] == [("a", 1), ("x", 0)]
    detail = await alerts_api.get_alert("b", identity=None)
    assert (detail.event_id, detail.repeat_count) == ("a", 1)


async def test_worker_resumes_from_the_last_repeat_after_a_restart(db, session_factory, monkeypatch):
    await ingest_events(db, [event("a", 0), event("b", 3600)])
    await db.commit()
    asked = []

    async def get_json(client, path, params=None):
        asked.append(datetime.fromisoformat(params["from"]))
        return {"items": [event("b", 3600), event("c", 3630)]}

    monkeypatch.setattr(worker_module, "Session", session_factory)
    monkeypatch.setattr(worker_module.cv, "get_json", get_json)
    await Worker(client=None).sync_events()
    assert asked == [START + timedelta(seconds=3600 - 60)]
    assert set((await db.scalars(select(AlertRepeat.event_id))).all()) == {"b", "c"}
