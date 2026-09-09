from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import CurrentUser, DbSession, get_current_user
from app.core.config import get_settings
from app.models import (
    Article,
    Certification,
    ContactMessage,
    DemoModel,
    DemoRun,
    Experience,
    Project,
    Skill,
    VisitorEvent,
)
from app.schemas import (
    ArticleCreate,
    ArticleResponse,
    ArticleUpdate,
    CertificationCreate,
    CertificationResponse,
    CertificationUpdate,
    ContactResponse,
    ContactStatus,
    ContactStatusUpdate,
    DemoCreate,
    DemoResponse,
    DemoUpdate,
    ExperienceCreate,
    ExperienceResponse,
    ExperienceUpdate,
    PasswordChange,
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
    SkillCreate,
    SkillResponse,
    SkillUpdate,
)
from app.services.auth import hash_password, verify_password

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(get_current_user)])


def _get_or_404[ModelT](db: Session, model: type[ModelT], item_id: uuid.UUID) -> ModelT:
    item = db.get(model, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item


def _create[ModelT](db: Session, model: type[ModelT], payload: BaseModel) -> ModelT:
    item = model(**payload.model_dump(exclude_unset=True))
    db.add(item)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Item already exists"
        ) from None
    db.refresh(item)
    return item


def _update[ModelT](db: Session, item: ModelT, payload: BaseModel) -> ModelT:
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Item already exists"
        ) from None
    db.refresh(item)
    return item


def _delete(db: Session, item: object) -> Response:
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _ordered(db: Session, model: Any) -> list[Any]:
    return list(db.scalars(select(model).order_by(model.display_order, model.created_at)))


@router.get("/projects", response_model=list[ProjectResponse])
def list_projects(db: DbSession) -> list[Project]:
    return _ordered(db, Project)


@router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: DbSession) -> Project:
    return _create(db, Project, payload)


@router.get("/projects/{item_id}", response_model=ProjectResponse)
def get_project(item_id: uuid.UUID, db: DbSession) -> Project:
    return _get_or_404(db, Project, item_id)


@router.patch("/projects/{item_id}", response_model=ProjectResponse)
@router.put("/projects/{item_id}", response_model=ProjectResponse)
def update_project(item_id: uuid.UUID, payload: ProjectUpdate, db: DbSession) -> Project:
    return _update(db, _get_or_404(db, Project, item_id), payload)


@router.delete("/projects/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(item_id: uuid.UUID, db: DbSession) -> Response:
    return _delete(db, _get_or_404(db, Project, item_id))


@router.get("/experiences", response_model=list[ExperienceResponse])
def list_experiences(db: DbSession) -> list[Experience]:
    return _ordered(db, Experience)


@router.post("/experiences", response_model=ExperienceResponse, status_code=201)
def create_experience(payload: ExperienceCreate, db: DbSession) -> Experience:
    return _create(db, Experience, payload)


@router.get("/experiences/{item_id}", response_model=ExperienceResponse)
def get_experience(item_id: uuid.UUID, db: DbSession) -> Experience:
    return _get_or_404(db, Experience, item_id)


@router.patch("/experiences/{item_id}", response_model=ExperienceResponse)
@router.put("/experiences/{item_id}", response_model=ExperienceResponse)
def update_experience(item_id: uuid.UUID, payload: ExperienceUpdate, db: DbSession) -> Experience:
    return _update(db, _get_or_404(db, Experience, item_id), payload)


@router.delete("/experiences/{item_id}", status_code=204)
def delete_experience(item_id: uuid.UUID, db: DbSession) -> Response:
    return _delete(db, _get_or_404(db, Experience, item_id))


@router.get("/skills", response_model=list[SkillResponse])
def list_skills(db: DbSession) -> list[Skill]:
    return _ordered(db, Skill)


@router.post("/skills", response_model=SkillResponse, status_code=201)
def create_skill(payload: SkillCreate, db: DbSession) -> Skill:
    return _create(db, Skill, payload)


@router.get("/skills/{item_id}", response_model=SkillResponse)
def get_skill(item_id: uuid.UUID, db: DbSession) -> Skill:
    return _get_or_404(db, Skill, item_id)


@router.patch("/skills/{item_id}", response_model=SkillResponse)
@router.put("/skills/{item_id}", response_model=SkillResponse)
def update_skill(item_id: uuid.UUID, payload: SkillUpdate, db: DbSession) -> Skill:
    return _update(db, _get_or_404(db, Skill, item_id), payload)


@router.delete("/skills/{item_id}", status_code=204)
def delete_skill(item_id: uuid.UUID, db: DbSession) -> Response:
    return _delete(db, _get_or_404(db, Skill, item_id))


@router.get("/certifications", response_model=list[CertificationResponse])
def list_certifications(db: DbSession) -> list[Certification]:
    return _ordered(db, Certification)


@router.post("/certifications", response_model=CertificationResponse, status_code=201)
def create_certification(payload: CertificationCreate, db: DbSession) -> Certification:
    return _create(db, Certification, payload)


@router.get("/certifications/{item_id}", response_model=CertificationResponse)
def get_certification(item_id: uuid.UUID, db: DbSession) -> Certification:
    return _get_or_404(db, Certification, item_id)


@router.patch("/certifications/{item_id}", response_model=CertificationResponse)
@router.put("/certifications/{item_id}", response_model=CertificationResponse)
def update_certification(
    item_id: uuid.UUID, payload: CertificationUpdate, db: DbSession
) -> Certification:
    return _update(db, _get_or_404(db, Certification, item_id), payload)


@router.delete("/certifications/{item_id}", status_code=204)
def delete_certification(item_id: uuid.UUID, db: DbSession) -> Response:
    return _delete(db, _get_or_404(db, Certification, item_id))


@router.get("/articles", response_model=list[ArticleResponse])
def list_articles(db: DbSession) -> list[Article]:
    return _ordered(db, Article)


@router.post("/articles", response_model=ArticleResponse, status_code=201)
def create_article(payload: ArticleCreate, db: DbSession) -> Article:
    return _create(db, Article, payload)


@router.get("/articles/{item_id}", response_model=ArticleResponse)
def get_article(item_id: uuid.UUID, db: DbSession) -> Article:
    return _get_or_404(db, Article, item_id)


@router.patch("/articles/{item_id}", response_model=ArticleResponse)
@router.put("/articles/{item_id}", response_model=ArticleResponse)
def update_article(item_id: uuid.UUID, payload: ArticleUpdate, db: DbSession) -> Article:
    return _update(db, _get_or_404(db, Article, item_id), payload)


@router.delete("/articles/{item_id}", status_code=204)
def delete_article(item_id: uuid.UUID, db: DbSession) -> Response:
    return _delete(db, _get_or_404(db, Article, item_id))


@router.get("/demos", response_model=list[DemoResponse])
def list_demos(db: DbSession) -> list[DemoModel]:
    return _ordered(db, DemoModel)


@router.post("/demos", response_model=DemoResponse, status_code=201)
def create_demo(payload: DemoCreate, db: DbSession) -> DemoModel:
    return _create(db, DemoModel, payload)


@router.get("/demos/{item_id}", response_model=DemoResponse)
def get_demo(item_id: uuid.UUID, db: DbSession) -> DemoModel:
    return _get_or_404(db, DemoModel, item_id)


@router.patch("/demos/{item_id}", response_model=DemoResponse)
@router.put("/demos/{item_id}", response_model=DemoResponse)
def update_demo(item_id: uuid.UUID, payload: DemoUpdate, db: DbSession) -> DemoModel:
    return _update(db, _get_or_404(db, DemoModel, item_id), payload)


@router.delete("/demos/{item_id}", status_code=204)
def delete_demo(item_id: uuid.UUID, db: DbSession) -> Response:
    return _delete(db, _get_or_404(db, DemoModel, item_id))


@router.get("/messages", response_model=list[ContactResponse])
def list_messages(
    db: DbSession, message_status: ContactStatus | None = None
) -> list[ContactMessage]:
    query = select(ContactMessage).order_by(ContactMessage.created_at.desc())
    if message_status is not None:
        query = query.where(ContactMessage.status == message_status.value)
    return list(db.scalars(query))


@router.patch("/messages/{item_id}", response_model=ContactResponse)
@router.patch("/messages/{item_id}/status", response_model=ContactResponse)
def update_message_status(
    item_id: uuid.UUID, payload: ContactStatusUpdate, db: DbSession
) -> ContactMessage:
    item = _get_or_404(db, ContactMessage, item_id)
    item.status = payload.status.value
    db.commit()
    db.refresh(item)
    return item


def _count(db: Session, model: Any) -> int:
    return int(db.scalar(select(func.count()).select_from(model)) or 0)


def _event_count(db: Session, event_types: list[str]) -> int:
    return int(
        db.scalar(
            select(func.count())
            .select_from(VisitorEvent)
            .where(VisitorEvent.event_type.in_(event_types))
        )
        or 0
    )


def _popular(db: Session, event_types: list[str]) -> str | None:
    row = db.execute(
        select(VisitorEvent.entity_slug, func.count().label("views"))
        .where(
            VisitorEvent.event_type.in_(event_types),
            VisitorEvent.entity_slug.is_not(None),
        )
        .group_by(VisitorEvent.entity_slug)
        .order_by(func.count().desc(), VisitorEvent.entity_slug)
        .limit(1)
    ).first()
    return str(row[0]) if row else None


@router.get("/overview")
def overview(db: DbSession) -> dict[str, Any]:
    recent = list(
        db.scalars(select(ContactMessage).order_by(ContactMessage.created_at.desc()).limit(5))
    )
    total_runs = _count(db, DemoRun)
    return {
        "projects": _count(db, Project),
        "articles": _count(db, Article),
        "messages": _count(db, ContactMessage),
        "events": _count(db, VisitorEvent),
        "demo_runs": total_runs,
        "total_portfolio_views": _event_count(db, ["homepage_view", "page_view"]),
        "total_demo_runs": total_runs,
        "total_messages": _count(db, ContactMessage),
        "popular_project": _popular(db, ["project_view", "case_study_view"]),
        "popular_demo": _popular(db, ["demo_open", "demo_started", "demo_run"]),
        "recent_messages": [
            ContactResponse.model_validate(item).model_dump(mode="json") for item in recent
        ],
    }


@router.get("/analytics")
def analytics(db: DbSession) -> dict[str, Any]:
    grouped = db.execute(
        select(VisitorEvent.event_type, func.count()).group_by(VisitorEvent.event_type)
    ).all()
    return {
        "total_events": _count(db, VisitorEvent),
        "events_by_type": dict(sorted((str(name), int(count)) for name, count in grouped)),
        "total_demo_runs": _count(db, DemoRun),
        "popular_project": _popular(db, ["project_view", "case_study_view"]),
        "popular_demo": _popular(db, ["demo_open", "demo_started", "demo_run"]),
    }


@router.get("/settings")
def safe_settings() -> dict[str, Any]:
    settings = get_settings()
    return {
        "cookie_name": settings.COOKIE_NAME,
        "cookie_secure": settings.COOKIE_SECURE,
        "cookie_samesite": settings.COOKIE_SAMESITE,
        "access_token_minutes": settings.ACCESS_TOKEN_MINUTES,
    }


@router.post("/settings/password", status_code=204)
@router.patch("/settings/password", status_code=204)
def change_password(payload: PasswordChange, current_user: CurrentUser, db: DbSession) -> Response:
    if not verify_password(current_user.password_hash, payload.current_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if verify_password(current_user.password_hash, payload.new_password):
        raise HTTPException(status_code=400, detail="New password must be different")
    current_user.password_hash = hash_password(payload.new_password)
    current_user.token_version += 1
    db.commit()
    return Response(status_code=204)
