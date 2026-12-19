"""The demo clips loop every 10 s: foam that peaks for ~4 s per loop must not be reported as high for 30 s."""

from datetime import datetime, timedelta, timezone

import pytest
from app.services import worker as worker_module
from app.services.foam_watch import FoamWatch
from app.services.worker import TICK_S, Worker

START = datetime(2026, 1, 1, tzinfo=timezone.utc)


def looping_clip(t: float) -> float:
    """Clip 2 (gemini2_be_suc_khi): 68 % foam during the last 4 s of every 10 s loop."""
    return 68.0 if t % 10 >= 6 else 10.0


def raised(curve, period: float, phase: float, seconds: int = 600) -> bool:
    watch = FoamWatch()
    times = [phase + i * period for i in range(int(seconds / period))]
    return any([watch.update("tank", curve(t), 60, 30, START + timedelta(seconds=t)) for t in times])


# A round takes a little longer than the sleep between rounds.
@pytest.mark.parametrize("work_s", [0, 0.05, 0.3])
def test_looping_peaks_do_not_raise_foam_high(work_s):
    assert not any(raised(looping_clip, TICK_S + work_s, phase / 10) for phase in range(100))


def test_the_old_10s_period_did_raise_it():
    assert raised(looping_clip, 10, 7)


def test_foam_that_stays_high_raises_foam_high_once():
    watch = FoamWatch()
    fired = [watch.update("tank", 68, 60, 30, START + timedelta(seconds=t)) for t in range(0, 120, TICK_S)]
    assert fired.count(True) == 1
    assert fired.index(True) * TICK_S == 30


@pytest.mark.anyio
async def test_worker_reads_observations_on_every_tick(monkeypatch):
    class Stop(Exception):
        pass

    calls, sleeps = [], []

    async def job(name):
        calls.append(name)

    async def sleep(seconds):
        sleeps.append(seconds)
        if len(sleeps) == 4:
            raise Stop

    worker = Worker(client=None)
    monkeypatch.setattr(worker, "sync_events", lambda: job("events"))
    monkeypatch.setattr(worker, "sync_readings", lambda: job("readings"))
    monkeypatch.setattr(worker, "cleanup", lambda: job("cleanup"))
    monkeypatch.setattr(worker_module.asyncio, "sleep", sleep)
    with pytest.raises(Stop):
        await worker.run()
    assert sleeps == [TICK_S] * 4
    assert (calls.count("readings"), calls.count("events"), calls.count("cleanup")) == (4, 4, 1)


def test_a_gap_in_foam_readings_restarts_the_hold_time():
    watch = FoamWatch()
    at = lambda t: START + timedelta(seconds=t)  # noqa: E731
    assert not watch.update("tank", 68, 60, 30, at(0))
    assert not watch.update("tank", None, 60, 30, at(20))  # foam reading lost for a while
    fired = [watch.update("tank", 68, 60, 30, at(t)) for t in range(60, 120, TICK_S)]  # back after 60 s
    assert fired.count(True) == 1
    assert fired.index(True) * TICK_S == 30  # a full hold from when the readings came back, not from t=0


@pytest.mark.anyio
async def test_last_error_clears_only_when_the_same_job_succeeds():
    worker = Worker(client=None)
    state = {"events": False, "readings": True}

    def job(name):
        async def run():
            if not state[name]:
                raise RuntimeError("cv-api down")
        return run

    await worker._guard("events", job("events"))
    assert worker.status["last_error"].startswith("events: ")
    await worker._guard("readings", job("readings"))
    assert worker.status["last_error"].startswith("events: ")  # another job's success does not clear it
    state["events"] = True
    await worker._guard("events", job("events"))
    assert worker.status["last_error"] is None
