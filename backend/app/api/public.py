from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy import select

from app.api.dependencies import DbSession
from app.core.config import get_settings
from app.models import (
    Article,
    Certification,
    DemoModel,
    Experience,
    MediaAsset,
    Project,
    Service,
    SiteSetting,
    Skill,
)
from app.schemas import (
    ArticleResponse,
    CertificationResponse,
    DemoResponse,
    ExperienceResponse,
    ProjectResponse,
    ServiceResponse,
    SiteSettingsResponse,
)

router = APIRouter(tags=["public"])


def _ordered_query(model: Any):  # type: ignore[no-untyped-def]
    return select(model).order_by(model.display_order, model.created_at)


@router.get("/projects", response_model=list[ProjectResponse])
def projects(db: DbSession) -> list[Project]:
    return list(db.scalars(_ordered_query(Project).where(Project.published.is_(True))))


@router.get("/work", response_model=list[ProjectResponse])
def work(db: DbSession) -> list[Project]:
    return projects(db)


@router.get("/experiences", response_model=list[ExperienceResponse])
def experiences(db: DbSession) -> list[Experience]:
    return list(db.scalars(_ordered_query(Experience)))


@router.get("/services", response_model=list[ServiceResponse])
def services(db: DbSession) -> list[Service]:
    return list(db.scalars(_ordered_query(Service).where(Service.published.is_(True))))


@router.get("/credentials", response_model=list[CertificationResponse])
def credentials(db: DbSession) -> list[Certification]:
    return list(db.scalars(_ordered_query(Certification).where(Certification.published.is_(True))))


@router.get("/site-settings", response_model=SiteSettingsResponse | None)
def site_settings(db: DbSession) -> SiteSetting | None:
    return db.scalar(select(SiteSetting).where(SiteSetting.key == "site"))


@router.get("/media/{filename}")
def media(filename: str, db: DbSession) -> FileResponse:
    asset = db.scalar(select(MediaAsset).where(MediaAsset.filename == filename))
    if asset is None or filename != asset.filename or "/" in filename or "\\" in filename:
        raise HTTPException(status_code=404, detail="Media not found")
    root = get_settings().MEDIA_ROOT.resolve()
    path = (root / filename).resolve()
    if path.parent != root or not path.is_file():
        raise HTTPException(status_code=404, detail="Media not found")
    return FileResponse(path, media_type=asset.content_type, filename=asset.original_name)


@router.get("/projects/{slug}", response_model=ProjectResponse)
def project(slug: str, db: DbSession) -> Project:
    item = db.scalar(select(Project).where(Project.slug == slug, Project.published.is_(True)))
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return item


@router.get("/articles", response_model=list[ArticleResponse])
def articles(db: DbSession) -> list[Article]:
    return list(db.scalars(_ordered_query(Article).where(Article.published.is_(True))))


@router.get("/articles/{slug}", response_model=ArticleResponse)
def article(slug: str, db: DbSession) -> Article:
    item = db.scalar(select(Article).where(Article.slug == slug, Article.published.is_(True)))
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    return item


@router.get("/demos", response_model=list[DemoResponse])
def demos(db: DbSession) -> list[DemoModel]:
    return list(db.scalars(_ordered_query(DemoModel).where(DemoModel.enabled.is_(True))))


@router.get("/content/home")
def home(db: DbSession) -> dict[str, Any]:
    published_projects = list(
        db.scalars(_ordered_query(Project).where(Project.published.is_(True)))
    )
    published_articles = list(
        db.scalars(_ordered_query(Article).where(Article.published.is_(True)))
    )
    enabled_demos = list(db.scalars(_ordered_query(DemoModel).where(DemoModel.enabled.is_(True))))
    return {
        "projects": [
            ProjectResponse.model_validate(item).model_dump(mode="json")
            for item in published_projects
        ],
        "featured_projects": [
            ProjectResponse.model_validate(item).model_dump(mode="json")
            for item in published_projects
            if item.featured
        ],
        "experiences": list(db.scalars(_ordered_query(Experience))),
        "services": list(db.scalars(_ordered_query(Service).where(Service.published.is_(True)))),
        "skills": list(db.scalars(_ordered_query(Skill))),
        "certifications": list(
            db.scalars(_ordered_query(Certification).where(Certification.published.is_(True)))
        ),
        "credentials": list(
            db.scalars(_ordered_query(Certification).where(Certification.published.is_(True)))
        ),
        "site_settings": db.scalar(select(SiteSetting).where(SiteSetting.key == "site")),
        "articles": [
            ArticleResponse.model_validate(item).model_dump(mode="json")
            for item in published_articles
        ],
        "featured_articles": [
            ArticleResponse.model_validate(item).model_dump(mode="json")
            for item in published_articles
            if item.featured
        ],
        "demos": [
            DemoResponse.model_validate(item).model_dump(mode="json") for item in enabled_demos
        ],
    }
