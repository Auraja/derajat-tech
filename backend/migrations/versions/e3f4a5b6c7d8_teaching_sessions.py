"""Add teaching schedule sessions."""
from collections.abc import Sequence
import sqlalchemy as sa
from alembic import op

revision: str = "e3f4a5b6c7d8"
down_revision: str | None = "d1a6b7c8e902"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

def upgrade() -> None:
    op.create_table(
        "teaching_sessions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("title", sa.String(300), nullable=False),
        sa.Column("activities", sa.JSON(), nullable=False),
        sa.Column("participant_count", sa.Integer(), nullable=True),
        sa.Column("participant_label", sa.String(120), nullable=True),
        sa.Column("location", sa.String(200), nullable=True),
        sa.Column("instructors", sa.JSON(), nullable=False),
        sa.Column("status", sa.String(30), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("source", sa.String(30), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_teaching_sessions_title", "teaching_sessions", ["title"])
    op.create_index("ix_teaching_sessions_status", "teaching_sessions", ["status"])

def downgrade() -> None:
    op.drop_index("ix_teaching_sessions_status", table_name="teaching_sessions")
    op.drop_index("ix_teaching_sessions_title", table_name="teaching_sessions")
    op.drop_table("teaching_sessions")