"""Tank names, alert thresholds and analyzer trends (stored by the background worker)."""

from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, literal_column, select

from ..database import Session
from ..models import Tank, TankReading
from ..security import Identity, admin_editor, authenticated

router = APIRouter(prefix="/api/tanks", tags=["Tanks"])

# range -> (span in seconds, bucket in seconds): at most 720 points per chart. The 1h bucket stays below
# the 10 s loop of the demo clips, otherwise every point is the average of one whole loop and the line is flat.
RANGES = {"1h": (3600, 5), "6h": (21600, 60), "24h": (86400, 300)}
ORIGIN = datetime(2000, 1, 1, tzinfo=timezone.utc)


class TankRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    source_id: str
    name: str | None
    area: str | None
    foam_threshold_pct: float
    foam_hold_s: int
    colour_alerts: bool


class TankUpdate(BaseModel):
    name: str | None = Field(None, max_length=100)
    area: str | None = Field(None, max_length=100)
    foam_threshold_pct: float = Field(ge=1, le=100)
    foam_hold_s: int = Field(ge=0, le=3600)
    colour_alerts: bool

    @field_validator("name", "area", mode="before")
    @classmethod
    def blank_to_none(cls, value):
        return value.strip() or None if isinstance(value, str) else value


class SeriesResponse(BaseModel):
    range: str
    bucket_s: int
    series: dict[str, list[tuple[datetime, float]]]


@router.get("", response_model=list[TankRead])
async def list_tanks(identity: Identity = Depends(authenticated)):
    async with Session() as db:
        return (await db.scalars(select(Tank).order_by(Tank.source_id))).all()


@router.get("/series", response_model=SeriesResponse)
async def foam_series(
    range: Literal["1h", "6h", "24h"] = "1h",
    source_id: str | None = Query(None, max_length=100),
    identity: Identity = Depends(authenticated),
):
    span, bucket_s = RANGES[range]
    bucket = func.date_bin(literal_column(f"interval '{bucket_s} seconds'"), TankReading.measured_at, ORIGIN)
    filters = [TankReading.measured_at >= datetime.now(timezone.utc) - timedelta(seconds=span)]
    filters.append(TankReading.foam_pct.is_not(None))
    if source_id:
        filters.append(TankReading.source_id == source_id)
    query = (
        select(TankReading.source_id, bucket.label("t"), func.avg(TankReading.foam_pct))
        .where(*filters)
        .group_by(TankReading.source_id, literal_column("t"))
        .order_by(literal_column("t"))
    )
    series: dict[str, list] = {}
    async with Session() as db:
        for sid, at, value in (await db.execute(query)).all():
            series.setdefault(sid, []).append((at, round(float(value), 1)))
    return SeriesResponse(range=range, bucket_s=bucket_s, series=series)


@router.put("/{source_id}", response_model=TankRead)
async def update_tank(source_id: str, data: TankUpdate, identity: Identity = Depends(admin_editor)):
    if not source_id or len(source_id) > 100:
        raise HTTPException(422, "Mã nguồn không hợp lệ.")
    async with Session() as db:
        tank = await db.get(Tank, source_id) or Tank(source_id=source_id)
        for key, value in data.model_dump().items():
            setattr(tank, key, value)
        db.add(tank)
        await db.commit()
        return tank
