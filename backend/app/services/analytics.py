from __future__ import annotations

import hashlib
import hmac

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import VisitorEvent

SERVER_EVENTS = {"contact_submission", "demo_run"}


def hash_session(session: str | None) -> str | None:
    if not session:
        return None
    return hmac.new(
        get_settings().JWT_SECRET.encode(), session.encode(), hashlib.sha256
    ).hexdigest()


def record_event(
    db: Session,
    *,
    event: str,
    route: str | None,
    entity_slug: str | None = None,
    session: str | None = None,
) -> VisitorEvent:
    item = VisitorEvent(
        event_type=event,
        path=route,
        entity_slug=entity_slug,
        session_hash=hash_session(session),
    )
    db.add(item)
    return item
