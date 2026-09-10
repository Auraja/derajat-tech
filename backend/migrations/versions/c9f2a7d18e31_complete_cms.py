"""add complete cms entities and fields

Revision ID: c9f2a7d18e31
Revises: 8d14da5abe8c
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "c9f2a7d18e31"
down_revision: str | None = "8d14da5abe8c"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("projects", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    op.add_column("projects", sa.Column("role", sa.String(200), nullable=True))
    op.add_column("projects", sa.Column("start_date", sa.Date(), nullable=True))
    op.add_column("projects", sa.Column("end_date", sa.Date(), nullable=True))
    op.add_column("projects", sa.Column("project_url", sa.String(500), nullable=True))
    op.add_column("experiences", sa.Column("logo", sa.String(500), nullable=True))
    op.add_column("experiences", sa.Column("employment_type", sa.String(100), nullable=True))
    op.add_column("experiences", sa.Column("location", sa.String(200), nullable=True))
    op.add_column("certifications", sa.Column("image", sa.String(500), nullable=True))
    op.add_column(
        "certifications", sa.Column("description", sa.Text(), nullable=False, server_default="")
    )
    op.add_column(
        "certifications",
        sa.Column("published", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_index("ix_certifications_published", "certifications", ["published"])
    op.add_column(
        "contact_messages",
        sa.Column("subject", sa.String(200), nullable=False, server_default="Portfolio inquiry"),
    )
    op.execute(
        "UPDATE contact_messages SET status='read' "
        "WHERE status IN ('contacted','in_discussion','closed')"
    )
    op.create_table(
        "services",
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("slug", sa.String(200), nullable=False),
        sa.Column("short_description", sa.String(500), nullable=False, server_default=""),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("icon", sa.String(500), nullable=True),
        sa.Column("cta_label", sa.String(120), nullable=True),
        sa.Column("cta_url", sa.String(500), nullable=True),
        sa.Column("published", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_services_slug", "services", ["slug"], unique=True)
    op.create_index("ix_services_published", "services", ["published"])
    op.create_index("ix_services_display_order", "services", ["display_order"])
    op.create_table(
        "media_assets",
        sa.Column("original_name", sa.String(255), nullable=False),
        sa.Column("filename", sa.String(255), nullable=False, unique=True),
        sa.Column("url", sa.String(500), nullable=False, unique=True),
        sa.Column("content_type", sa.String(100), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("alt_text", sa.String(300), nullable=True),
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "site_settings",
        sa.Column(
            "site_name", sa.String(200), nullable=False, server_default="Derajat Salim Wibowo"
        ),
        sa.Column("logo", sa.String(500), nullable=True),
        sa.Column("favicon", sa.String(500), nullable=True),
        sa.Column("profile_image", sa.String(500), nullable=True),
        sa.Column("hero_eyebrow", sa.String(200), nullable=True),
        sa.Column("hero_title", sa.String(300), nullable=True),
        sa.Column("hero_description", sa.Text(), nullable=True),
        sa.Column("about_title", sa.String(300), nullable=True),
        sa.Column("about_description", sa.Text(), nullable=True),
        sa.Column("contact_email", sa.String(320), nullable=True),
        sa.Column("linkedin_url", sa.String(500), nullable=True),
        sa.Column("github_url", sa.String(500), nullable=True),
        sa.Column("resume_url", sa.String(500), nullable=True),
        sa.Column("cv_url", sa.String(500), nullable=True),
        sa.Column("default_og_image", sa.String(500), nullable=True),
        sa.Column("footer_text", sa.String(500), nullable=True),
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("site_settings")
    op.drop_table("media_assets")
    op.drop_table("services")
    op.drop_column("contact_messages", "subject")
    op.drop_index("ix_certifications_published", table_name="certifications")
    op.drop_column("certifications", "published")
    op.drop_column("certifications", "description")
    op.drop_column("certifications", "image")
    op.drop_column("experiences", "location")
    op.drop_column("experiences", "employment_type")
    op.drop_column("experiences", "logo")
    op.drop_column("projects", "project_url")
    op.drop_column("projects", "end_date")
    op.drop_column("projects", "start_date")
    op.drop_column("projects", "role")
    op.drop_column("projects", "description")
