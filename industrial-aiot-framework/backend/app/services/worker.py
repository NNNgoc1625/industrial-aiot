"""Background loop: pulls CV events into alerts, stores analyzer readings, raises foam_high."""

import asyncio
import logging
from datetime import datetime, timedelta, timezone

import httpx
from sqlalchemy import delete, func, select

from ..config import get_settings
from ..database import Session
from ..models import Alert, AlertAction, Tank, TankReading
from . import cv
from .alert_store import has_open_foam_alert, ingest_events, new_foam_alert
from .foam_watch import FoamWatch
from .tanks import ensure_tanks

log = logging.getLogger(__name__)
# Sample well below the 10 s loop of the demo clips (and any short cycle of a real tank): a 10 s period always hit
# the same moment of the loop, so foam that peaks for 4 s looked like foam that stays high.
TICK_S = 3
CLEANUP_TICKS = 3600 // TICK_S
PAGE = 200
MAX_PAGES = 10
OVERLAP = timedelta(seconds=60)


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _ok(measurement: dict | None) -> dict:
    return measurement if isinstance(measurement, dict) and measurement.get("status") == "ok" else {}


class Worker:
    def __init__(self, client: httpx.AsyncClient) -> None:
        self.client = client
        self.cursor: datetime | None = None
        self.foam = FoamWatch()
        self.last_measured: dict[str, str] = {}
        self.status: dict = {"events_synced_at": None, "readings_synced_at": None, "last_error": None}

    async def run(self) -> None:
        tick = 0
        while True:
            await self._guard("events", self.sync_events)
            await self._guard("readings", self.sync_readings)
            if tick % CLEANUP_TICKS == 0:
                await self._guard("cleanup", self.cleanup)
            tick += 1
            await asyncio.sleep(TICK_S)

    async def _guard(self, name: str, job) -> None:
        try:
            await job()
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # keep the loop alive whatever one round does
            self.status["last_error"] = f"{name}: {exc.__class__.__name__}: {exc}"[:300]
            log.warning("Worker %s failed: %s", name, exc)
        else:
            # Only this job succeeding clears its own error: another job working says nothing about this one.
            if (self.status["last_error"] or "").startswith(f"{name}: "):
                self.status["last_error"] = None

    async def sync_events(self) -> None:
        if self.cursor is None:
            async with Session() as db:
                latest = await db.scalar(
                    select(func.max(Alert.last_occurred_at)).where(Alert.event_type != "foam_high")
                )
            # First start: only the last hour, so an old event log does not flood the alert inbox.
            self.cursor = latest - OVERLAP if latest else _now() - timedelta(hours=1)
        events = []
        for page in range(MAX_PAGES):
            params = {"from": self.cursor.isoformat(), "limit": PAGE, "offset": page * PAGE}
            items = (await cv.get_json(self.client, "/events/history", params))["items"]
            events += items
            if len(items) < PAGE:
                break
        async with Session() as db:
            await ingest_events(db, events)
            await db.commit()
        if events:
            newest = max(cv.parse_time(event["occurred_at"]) for event in events)
            self.cursor = max(self.cursor, newest - OVERLAP)
        self.status["events_synced_at"] = _now().isoformat()

    async def sync_readings(self) -> None:
        health = await cv.get_json(self.client, "/health")
        observations = await cv.get_json(self.client, "/observations")
        async with Session() as db:
            tanks = await ensure_tanks(db, [source["source_id"] for source in health.get("sources", [])])
            for source_id, observation in observations.items():
                reading = self._reading(source_id, observation)
                if reading is None:
                    continue
                db.add(reading)
                tank = tanks.get(source_id) or (await ensure_tanks(db, [source_id]))[source_id]
                await self._foam_check(db, tank, reading)
            await db.commit()
        self.status["readings_synced_at"] = _now().isoformat()

    def _reading(self, source_id: str, observation: dict | None) -> TankReading | None:
        # The top-level status only describes the object detector; each analyzer has its own, checked by _ok.
        if not observation or not observation.get("measured_at"):
            return None
        if self.last_measured.get(source_id) == observation["measured_at"]:
            return None  # the CV service has not produced a new result since the last round
        analyzers = observation.get("analyzers") or {}
        foam, overflow, colour = (_ok(analyzers.get(name)) for name in ("foam_coverage", "overflow", "water_colour"))
        if not (foam or overflow or colour):
            return None
        self.last_measured[source_id] = observation["measured_at"]
        return TankReading(
            source_id=source_id,
            measured_at=cv.parse_time(observation["measured_at"]),
            foam_pct=foam.get("foam_coverage_pct"),
            overflow_active=overflow.get("active"),
            overflow_ratio=overflow.get("changed_ratio"),
            colour=colour.get("colour"),
            colour_hex=colour.get("hex"),
        )

    async def _foam_check(self, db, tank: Tank, reading: TankReading) -> None:
        fire = self.foam.update(
            tank.source_id, reading.foam_pct, tank.foam_threshold_pct, tank.foam_hold_s, reading.measured_at
        )
        if not fire or await has_open_foam_alert(db, tank.source_id):
            return
        photo = await cv.get_bytes(self.client, f"/snapshot/{tank.source_id}.jpg")
        result = {
            "foam_coverage_pct": reading.foam_pct,
            "threshold_pct": tank.foam_threshold_pct,
            "hold_s": tank.foam_hold_s,
        }
        alert = new_foam_alert(tank.source_id, reading.measured_at, result, photo)
        db.add(alert)
        db.add(AlertAction(event_id=alert.event_id, action="created"))

    async def cleanup(self) -> None:
        keep = timedelta(days=get_settings().readings_keep_days)
        async with Session() as db:
            await db.execute(delete(TankReading).where(TankReading.measured_at < _now() - keep))
            await db.commit()
