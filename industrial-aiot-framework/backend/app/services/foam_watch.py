"""Raises foam_high once the foam coverage stays at or above a tank's threshold for its hold time."""

from datetime import datetime


class FoamWatch:
    def __init__(self) -> None:
        self._since: dict[str, datetime] = {}
        self._armed: dict[str, bool] = {}

    def update(self, source_id: str, pct: float | None, threshold: float, hold_s: int, at: datetime) -> bool:
        """True exactly once per excursion above the threshold; unknown values keep the current state."""
        if pct is None:
            return False
        if pct < threshold:
            self._since.pop(source_id, None)
            self._armed[source_id] = True
            return False
        start = self._since.setdefault(source_id, at)
        if self._armed.get(source_id, True) and (at - start).total_seconds() >= hold_s:
            self._armed[source_id] = False
            return True
        return False
