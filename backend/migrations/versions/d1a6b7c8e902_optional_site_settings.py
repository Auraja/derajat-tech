"""Relax optional site setting fields.

Revision ID: d1a6b7c8e902
Revises: c9f2a7d18e31
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "d1a6b7c8e902"
down_revision: str | None = "c9f2a7d18e31"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


_OPTIONAL_COLUMNS = (
    "hero_title",
    "hero_description",
    "contact_email",
    "linkedin_url",
    "github_url",
)


def upgrade() -> None:
    types = {
        "hero_title": sa.String(250),
        "hero_description": sa.Text(),
        "contact_email": sa.String(320),
        "linkedin_url": sa.String(500),
        "github_url": sa.String(500),
    }
    for column in _OPTIONAL_COLUMNS:
        op.alter_column("site_settings", column, existing_type=types[column], nullable=True)


def downgrade() -> None:
    defaults = {
        "hero_title": "",
        "hero_description": "",
        "contact_email": "derajat03@gmail.com",
        "linkedin_url": "",
        "github_url": "",
    }
    types = {
        "hero_title": sa.String(250),
        "hero_description": sa.Text(),
        "contact_email": sa.String(320),
        "linkedin_url": sa.String(500),
        "github_url": sa.String(500),
    }
    for column in _OPTIONAL_COLUMNS:
        op.execute(
            sa.text(f"UPDATE site_settings SET {column}=:value WHERE {column} IS NULL").bindparams(
                value=defaults[column]
            )
        )
        op.alter_column("site_settings", column, existing_type=types[column], nullable=False)
