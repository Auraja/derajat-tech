"""Align the existing CMS schema with the final admin contract.

Revision ID: c9f2a7d18e31
Revises: c4b8f7e21a90
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "c9f2a7d18e31"
down_revision: str | None = "c4b8f7e21a90"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "services",
        sa.Column("short_description", sa.String(500), nullable=False, server_default=""),
    )
    op.add_column("services", sa.Column("cta_label", sa.String(120), nullable=True))
    op.add_column("services", sa.Column("cta_url", sa.String(500), nullable=True))

    op.add_column("media_assets", sa.Column("alt_text", sa.String(300), nullable=True))
    op.drop_column("media_assets", "width")
    op.drop_column("media_assets", "height")

    op.execute("UPDATE contact_messages SET subject='Portfolio inquiry' WHERE subject IS NULL")
    op.alter_column(
        "contact_messages",
        "subject",
        existing_type=sa.String(250),
        type_=sa.String(200),
        nullable=False,
        server_default="Portfolio inquiry",
    )

    op.alter_column("site_settings", "site_title", new_column_name="site_name")
    op.add_column("site_settings", sa.Column("logo", sa.String(500), nullable=True))
    op.add_column("site_settings", sa.Column("favicon", sa.String(500), nullable=True))
    op.add_column("site_settings", sa.Column("profile_image", sa.String(500), nullable=True))
    op.add_column("site_settings", sa.Column("hero_eyebrow", sa.String(200), nullable=True))
    op.add_column("site_settings", sa.Column("about_title", sa.String(300), nullable=True))
    op.add_column("site_settings", sa.Column("about_description", sa.Text(), nullable=True))
    op.add_column("site_settings", sa.Column("resume_url", sa.String(500), nullable=True))
    op.add_column("site_settings", sa.Column("cv_url", sa.String(500), nullable=True))
    op.add_column("site_settings", sa.Column("default_og_image", sa.String(500), nullable=True))
    op.add_column("site_settings", sa.Column("footer_text", sa.String(500), nullable=True))
    op.drop_constraint("site_settings_key_key", "site_settings", type_="unique")
    op.drop_column("site_settings", "key")
    op.drop_column("site_settings", "availability_text")


def downgrade() -> None:
    op.add_column(
        "site_settings",
        sa.Column("availability_text", sa.String(250), nullable=False, server_default=""),
    )
    op.add_column(
        "site_settings", sa.Column("key", sa.String(100), nullable=False, server_default="default")
    )
    op.create_unique_constraint("site_settings_key_key", "site_settings", ["key"])
    op.drop_column("site_settings", "footer_text")
    op.drop_column("site_settings", "default_og_image")
    op.drop_column("site_settings", "cv_url")
    op.drop_column("site_settings", "resume_url")
    op.drop_column("site_settings", "about_description")
    op.drop_column("site_settings", "about_title")
    op.drop_column("site_settings", "hero_eyebrow")
    op.drop_column("site_settings", "profile_image")
    op.drop_column("site_settings", "favicon")
    op.drop_column("site_settings", "logo")
    op.alter_column("site_settings", "site_name", new_column_name="site_title")

    op.alter_column(
        "contact_messages",
        "subject",
        existing_type=sa.String(200),
        type_=sa.String(250),
        nullable=True,
        server_default=None,
    )

    op.add_column(
        "media_assets", sa.Column("height", sa.Integer(), nullable=False, server_default="0")
    )
    op.add_column(
        "media_assets", sa.Column("width", sa.Integer(), nullable=False, server_default="0")
    )
    op.drop_column("media_assets", "alt_text")

    op.drop_column("services", "cta_url")
    op.drop_column("services", "cta_label")
    op.drop_column("services", "short_description")
