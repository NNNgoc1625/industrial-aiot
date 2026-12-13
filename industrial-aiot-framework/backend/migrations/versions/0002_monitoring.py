"""Tanks, analyzer readings, alert workflow, session user agent."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "0002_monitoring"
down_revision = "0001_auth"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("auth_sessions", sa.Column("user_agent", sa.String(300)))

    op.create_table(
        "tanks",
        sa.Column("source_id", sa.String(100), primary_key=True),
        sa.Column("name", sa.String(100)),
        sa.Column("area", sa.String(100)),
        sa.Column("foam_threshold_pct", sa.Float(), server_default="60", nullable=False),
        sa.Column("foam_hold_s", sa.Integer(), server_default="30", nullable=False),
        sa.Column("colour_alerts", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )

    op.create_table(
        "tank_readings",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("source_id", sa.String(100), nullable=False),
        sa.Column("measured_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("foam_pct", sa.Float()),
        sa.Column("overflow_active", sa.Boolean()),
        sa.Column("overflow_ratio", sa.Float()),
        sa.Column("colour", sa.String(30)),
        sa.Column("colour_hex", sa.String(7)),
    )
    op.create_index("ix_tank_readings_source_time", "tank_readings", ["source_id", "measured_at"])
    op.create_index("ix_tank_readings_measured_at", "tank_readings", ["measured_at"])

    op.create_table(
        "alerts",
        sa.Column("event_id", sa.String(200), primary_key=True),
        sa.Column("source_id", sa.String(100), nullable=False),
        sa.Column("event_type", sa.String(40), nullable=False),
        sa.Column("occurred_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("result", JSONB(), server_default="{}", nullable=False),
        sa.Column("evidence_path", sa.String(300)),
        sa.Column("evidence_clip", sa.String(300)),
        sa.Column("image", sa.LargeBinary()),
        sa.Column("status", sa.String(20), server_default="new", nullable=False),
        sa.Column("assignee_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="SET NULL")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("status IN ('new', 'ack', 'resolved', 'false_alarm')", name="ck_alerts_status"),
    )
    op.create_index("ix_alerts_source_id", "alerts", ["source_id"])
    op.create_index("ix_alerts_occurred_at", "alerts", ["occurred_at"])
    op.create_index("ix_alerts_status", "alerts", ["status"])

    op.create_table(
        "alert_actions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("event_id", sa.String(200), sa.ForeignKey("alerts.event_id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="SET NULL")),
        sa.Column("action", sa.String(20), nullable=False),
        sa.Column("note", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_alert_actions_event_id", "alert_actions", ["event_id"])


def downgrade():
    op.drop_table("alert_actions")
    op.drop_table("alerts")
    op.drop_table("tank_readings")
    op.drop_table("tanks")
    op.drop_column("auth_sessions", "user_agent")
