"""Complete CMS contract.

Revision ID: c4b8f7e21a90
Revises: 8d14da5abe8c
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "c4b8f7e21a90"
down_revision: str | Sequence[str] | None = "8d14da5abe8c"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("projects", sa.Column("role", sa.String(200), nullable=True))
    op.add_column(
        "projects", sa.Column("description", sa.Text(), nullable=False, server_default="")
    )
    op.add_column("projects", sa.Column("start_date", sa.Date(), nullable=True))
    op.add_column("projects", sa.Column("end_date", sa.Date(), nullable=True))
    op.add_column("projects", sa.Column("project_url", sa.String(500), nullable=True))
    op.execute("UPDATE projects SET description = short_description WHERE description = ''")
    op.add_column("experiences", sa.Column("logo", sa.String(500), nullable=True))
    op.add_column("experiences", sa.Column("employment_type", sa.String(100), nullable=True))
    op.add_column("experiences", sa.Column("location", sa.String(200), nullable=True))
    op.add_column("certifications", sa.Column("image", sa.String(500), nullable=True))
    op.add_column(
        "certifications", sa.Column("description", sa.Text(), nullable=False, server_default="")
    )
    op.add_column(
        "certifications",
        sa.Column("published", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.create_index("ix_certifications_published", "certifications", ["published"])
    op.add_column("contact_messages", sa.Column("subject", sa.String(250), nullable=True))
    op.execute(
        "UPDATE contact_messages SET status='read' WHERE status IN ('contacted', 'in_discussion')"
    )
    op.execute("UPDATE contact_messages SET status='archived' WHERE status='closed'")
    op.create_table(
        "services",
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("slug", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("icon", sa.String(500), nullable=True),
        sa.Column("published", sa.Boolean(), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_services_slug", "services", ["slug"], unique=True)
    op.create_index("ix_services_published", "services", ["published"])
    op.create_index("ix_services_display_order", "services", ["display_order"])
    op.create_table(
        "media_assets",
        sa.Column("filename", sa.String(255), nullable=False),
        sa.Column("original_name", sa.String(255), nullable=False),
        sa.Column("content_type", sa.String(100), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("width", sa.Integer(), nullable=False),
        sa.Column("height", sa.Integer(), nullable=False),
        sa.Column("url", sa.String(500), nullable=False),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("url"),
    )
    op.create_index("ix_media_assets_filename", "media_assets", ["filename"], unique=True)
    op.create_table(
        "site_settings",
        sa.Column("key", sa.String(100), nullable=False),
        sa.Column("site_title", sa.String(200), nullable=False),
        sa.Column("hero_title", sa.String(250), nullable=False),
        sa.Column("hero_description", sa.Text(), nullable=False),
        sa.Column("contact_email", sa.String(320), nullable=False),
        sa.Column("linkedin_url", sa.String(500), nullable=False),
        sa.Column("github_url", sa.String(500), nullable=False),
        sa.Column("availability_text", sa.String(250), nullable=False),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("key"),
    )


def downgrade() -> None:
    op.drop_table("site_settings")
    op.drop_index("ix_media_assets_filename", table_name="media_assets")
    op.drop_table("media_assets")
    op.drop_index("ix_services_display_order", table_name="services")
    op.drop_index("ix_services_published", table_name="services")
    op.drop_index("ix_services_slug", table_name="services")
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
    op.drop_column("projects", "description")
    op.drop_column("projects", "role")
