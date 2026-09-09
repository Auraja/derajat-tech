from __future__ import annotations

from fastapi import APIRouter, Request, Response, status

from app.api.dependencies import DbSession
from app.core.config import get_settings
from app.core.rate_limit import check_rate_limit, client_key
from app.models import ContactMessage
from app.schemas import ContactCreate, ContactResponse, EventAccepted, EventCreate
from app.services.analytics import SERVER_EVENTS, record_event

router = APIRouter(tags=["engagement"])


@router.post("/contact", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
def submit_contact(payload: ContactCreate, request: Request, response: Response, db: DbSession):  # type: ignore[no-untyped-def]
    # Silently accept honeypot submissions without creating data or consuming the human quota.
    if payload.website:
        response.status_code = status.HTTP_202_ACCEPTED
        return Response(status_code=status.HTTP_202_ACCEPTED)
    settings = get_settings()
    check_rate_limit("contact", client_key(request), settings.CONTACT_RATE_LIMIT)
    data = payload.model_dump(exclude={"website"})
    data["category"] = payload.category.value
    item = ContactMessage(**data, status="new")
    db.add(item)
    record_event(db, event="contact_submission", route="/contact")
    db.commit()
    db.refresh(item)
    return item


@router.post("/events", response_model=EventAccepted, status_code=status.HTTP_202_ACCEPTED)
def submit_event(payload: EventCreate, request: Request, db: DbSession) -> EventAccepted:
    settings = get_settings()
    check_rate_limit("event", client_key(request), settings.EVENT_RATE_LIMIT)
    # Conversion events are written by their authoritative server endpoints.
    recorded = payload.event not in SERVER_EVENTS
    timestamp = None
    if recorded:
        item = record_event(
            db,
            event=payload.event,
            route=payload.route,
            entity_slug=payload.entity_slug,
            session=payload.session,
        )
        db.commit()
        db.refresh(item)
        timestamp = item.created_at
    else:
        from app.models import utcnow

        timestamp = utcnow()
    return EventAccepted(
        event=payload.event,
        route=payload.route,
        recorded=recorded,
        timestamp=timestamp,
    )
