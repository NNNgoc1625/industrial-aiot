"""Tank rows are created on first sight of a CV source, so every source has alert settings."""

from collections.abc import Iterable

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Tank


async def ensure_tanks(db: AsyncSession, source_ids: Iterable[str]) -> dict[str, Tank]:
    tanks = {tank.source_id: tank for tank in (await db.scalars(select(Tank))).all()}
    for source_id in source_ids:
        if source_id not in tanks:
            # Explicit defaults: column defaults are only applied at INSERT, the foam check reads them before.
            tanks[source_id] = Tank(
                source_id=source_id, foam_threshold_pct=60.0, foam_hold_s=30, colour_alerts=True
            )
            db.add(tanks[source_id])
    return tanks
