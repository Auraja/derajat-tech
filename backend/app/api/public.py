from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.dependencies import DbSession
from app.models import Article, Certification, DemoModel, Experience, Project, Skill
from app.schemas import ArticleResponse, DemoResponse, ProjectResponse

router = APIRouter(tags=["public"])


def _ordered_query(model: Any):  # type: ignore[no-untyped-def]
    return select(model).order_by(model.display_order, model.created_at)


@router.get("/projects", response_model=list[ProjectResponse])
def projects(db: DbSession) -> list[Project]:
    return list(db.scalars(_ordered_query(Project).where(Project.published.is_(True))))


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
        "skills": list(db.scalars(_ordered_query(Skill))),
        "certifications": list(db.scalars(_ordered_query(Certification))),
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
