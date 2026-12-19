import uuid
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    LargeBinary,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, deferred, mapped_column, relationship

from .database import Base


class User(Base):
    __tablename__ = "users"
    __table_args__ = (CheckConstraint("role IN ('admin', 'operator')", name="ck_users_role"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    display_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="operator")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AuthSession(Base):
    __tablename__ = "auth_sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    refresh_token_hash: Mapped[str] = mapped_column(String(64))
    csrf_token_hash: Mapped[str] = mapped_column(String(64))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(300), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


ALERT_STATUSES = ("new", "ack", "resolved", "false_alarm")


class Tank(Base):
    """Display name and alert settings of one CV source (one camera watching one tank)."""

    __tablename__ = "tanks"

    source_id: Mapped[str] = mapped_column(String(100), primary_key=True)
    name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    area: Mapped[str | None] = mapped_column(String(100), nullable=True)
    foam_threshold_pct: Mapped[float] = mapped_column(Float, default=60.0, server_default="60")
    foam_hold_s: Mapped[int] = mapped_column(Integer, default=30, server_default="30")
    colour_alerts: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class TankReading(Base):
    """One sample of the CV analyzers, stored every ~3 s for the trend charts."""

    __tablename__ = "tank_readings"
    __table_args__ = (Index("ix_tank_readings_source_time", "source_id", "measured_at"),)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    source_id: Mapped[str] = mapped_column(String(100))
    measured_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    foam_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    overflow_active: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    overflow_ratio: Mapped[float | None] = mapped_column(Float, nullable=True)
    colour: Mapped[str | None] = mapped_column(String(30), nullable=True)
    colour_hex: Mapped[str | None] = mapped_column(String(7), nullable=True)


class Alert(Base):
    """A CV event (or a backend foam_high event) that an operator has to handle."""

    __tablename__ = "alerts"
    __table_args__ = (
        CheckConstraint("status IN ('new', 'ack', 'resolved', 'false_alarm')", name="ck_alerts_status"),
    )

    event_id: Mapped[str] = mapped_column(String(200), primary_key=True)
    source_id: Mapped[str] = mapped_column(String(100), index=True)
    event_type: Mapped[str] = mapped_column(String(40))
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    # Later events of the same problem are merged into the open alert (see AlertRepeat).
    last_occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    repeat_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    result: Mapped[dict] = mapped_column(JSONB, default=dict)
    evidence_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    evidence_clip: Mapped[str | None] = mapped_column(String(300), nullable=True)
    image: Mapped[bytes | None] = deferred(mapped_column(LargeBinary, nullable=True))
    status: Mapped[str] = mapped_column(String(20), default="new", server_default="new", index=True)
    assignee_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    assignee: Mapped[User | None] = relationship(lazy="joined")


class AlertRepeat(Base):
    """A CV event merged into an alert that was still open when it happened."""

    __tablename__ = "alert_repeats"

    event_id: Mapped[str] = mapped_column(String(200), primary_key=True)
    alert_id: Mapped[str] = mapped_column(ForeignKey("alerts.event_id", ondelete="CASCADE"), index=True)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class AlertAction(Base):
    """Timeline entry of an alert: created, ack, resolved, false_alarm, reopen or note."""

    __tablename__ = "alert_actions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    event_id: Mapped[str] = mapped_column(ForeignKey("alerts.event_id", ondelete="CASCADE"), index=True)
    user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action: Mapped[str] = mapped_column(String(20))
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped[User | None] = relationship(lazy="joined")
