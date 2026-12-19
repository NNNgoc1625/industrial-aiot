"""Merge repeated events into the open alert."""

import sqlalchemy as sa
from alembic import op

revision = "0003_alert_repeats"
down_revision = "0002_monitoring"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("alerts", sa.Column("repeat_count", sa.Integer(), server_default="0", nullable=False))
    op.add_column("alerts", sa.Column("last_occurred_at", sa.DateTime(timezone=True)))
    op.execute("UPDATE alerts SET last_occurred_at = occurred_at")
    op.alter_column("alerts", "last_occurred_at", nullable=False)
    op.create_index("ix_alerts_last_occurred_at", "alerts", ["last_occurred_at"])

    op.create_table(
        "alert_repeats",
        sa.Column("event_id", sa.String(200), primary_key=True),
        sa.Column("alert_id", sa.String(200), sa.ForeignKey("alerts.event_id", ondelete="CASCADE"), nullable=False),
        sa.Column("occurred_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_alert_repeats_alert_id", "alert_repeats", ["alert_id"])


def downgrade():
    op.drop_table("alert_repeats")
    op.drop_index("ix_alerts_last_occurred_at", "alerts")
    op.drop_column("alerts", "last_occurred_at")
    op.drop_column("alerts", "repeat_count")
