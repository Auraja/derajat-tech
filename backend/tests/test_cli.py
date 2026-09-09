from __future__ import annotations

from sqlalchemy import func, select


def test_seed_is_idempotent() -> None:
    from app.cli import seed_content
    from app.core.database import session_scope
    from app.models import Project

    seed_content()
    seed_content()

    with session_scope() as db:
        assert db.scalar(select(func.count()).select_from(Project)) == 2
