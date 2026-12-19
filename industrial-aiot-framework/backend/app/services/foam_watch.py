"""Raises foam_high once the foam coverage stays at or above a tank's threshold for its hold time."""

from datetime import datetime

# A gap in foam readings longer than this restarts the hold time: the foam may have dropped while it went unseen.
MAX_GAP_S = 10


class FoamWatch:
    def __init__(self) -> None:
        self._since: dict[str, datetime] = {}
        self._armed: dict[str, bool] = {}
        self._last_at: dict[str, datetime] = {}

    def update(self, source_id: str, pct: float | None, threshold: float, hold_s: int, at: datetime) -> bool:
        """True exactly once per excursion above the threshold; unknown values keep the current state."""
        if pct is None:
            return False
        last = self._last_at.get(source_id)
        self._last_at[source_id] = at
        if pct < threshold:
            self._since.pop(source_id, None)
            self._armed[source_id] = True
            return False
        if last is not None and (at - last).total_seconds() > MAX_GAP_S:
            self._since[source_id] = at
        start = self._since.setdefault(source_id, at)
        if self._armed.get(source_id, True) and (at - start).total_seconds() >= hold_s:
            self._armed[source_id] = False
            return True
        return False
