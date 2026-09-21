from __future__ import annotations

import uuid
from datetime import date, datetime
from enum import StrEnum
from typing import Annotated, Any, Literal

from pydantic import (
    AliasChoices,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    field_validator,
)

Slug = Annotated[str, StringConstraints(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=200)]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Timestamped(ORMModel):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=256)


class UserResponse(ORMModel):
    id: uuid.UUID
    email: EmailStr
    display_name: str


class ProjectFields(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    slug: Slug
    short_description: str = Field(
        default="", max_length=500, validation_alias=AliasChoices("short_description", "summary")
    )
    description: str = ""
    role: str | None = Field(default=None, max_length=200)
    start_date: date | None = None
    end_date: date | None = None
    problem: str = ""
    solution: str = ""
    technical_details: str = Field(
        default="", validation_alias=AliasChoices("technical_details", "description")
    )
    system_architecture: str | None = None
    dataset_input: str | None = None
    model: str | None = None
    evaluation: str | None = None
    challenges: str | None = None
    deployment: str | None = None
    stack: list[str] = Field(default_factory=list)
    metrics: dict[str, Any] = Field(default_factory=dict)
    github_url: str | None = Field(
        default=None, validation_alias=AliasChoices("github_url", "repository_url")
    )
    project_url: str | None = None
    demo_url: str | None = None
    thumbnail: str | None = None
    featured: bool = False
    published: bool = False
    display_order: int = 0


class ProjectCreate(ProjectFields):
    pass


class ProjectUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    slug: Slug | None = None
    short_description: str | None = Field(
        default=None, max_length=500, validation_alias=AliasChoices("short_description", "summary")
    )
    description: str | None = None
    role: str | None = Field(default=None, max_length=200)
    start_date: date | None = None
    end_date: date | None = None
    problem: str | None = None
    solution: str | None = None
    technical_details: str | None = Field(
        default=None, validation_alias=AliasChoices("technical_details", "description")
    )
    system_architecture: str | None = None
    dataset_input: str | None = None
    model: str | None = None
    evaluation: str | None = None
    challenges: str | None = None
    deployment: str | None = None
    stack: list[str] | None = None
    metrics: dict[str, Any] | None = None
    github_url: str | None = Field(
        default=None, validation_alias=AliasChoices("github_url", "repository_url")
    )
    project_url: str | None = None
    demo_url: str | None = None
    thumbnail: str | None = None
    featured: bool | None = None
    published: bool | None = None
    display_order: int | None = None


class ProjectResponse(ProjectFields, Timestamped):
    pass


class ExperienceFields(BaseModel):
    company: str = Field(
        min_length=1, max_length=200, validation_alias=AliasChoices("company", "organization")
    )
    role: str = Field(min_length=1, max_length=200)
    logo: str | None = Field(default=None, max_length=500)
    employment_type: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    description: str = ""
    start_date: date | None = None
    end_date: date | None = None
    current: bool = False
    display_order: int = 0


class ExperienceCreate(ExperienceFields):
    pass


class ExperienceUpdate(BaseModel):
    company: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
        validation_alias=AliasChoices("company", "organization"),
    )
    role: str | None = Field(default=None, min_length=1, max_length=200)
    logo: str | None = Field(default=None, max_length=500)
    employment_type: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    description: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    current: bool | None = None
    display_order: int | None = None


class ExperienceResponse(ExperienceFields, Timestamped):
    pass


class SkillFields(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: str = Field(min_length=1, max_length=120)
    proficiency: int | None = Field(
        default=None, ge=0, le=100, validation_alias=AliasChoices("proficiency", "level")
    )
    display_order: int = 0


class SkillCreate(SkillFields):
    pass


class SkillUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    category: str | None = Field(default=None, min_length=1, max_length=120)
    proficiency: int | None = Field(
        default=None, ge=0, le=100, validation_alias=AliasChoices("proficiency", "level")
    )
    display_order: int | None = None


class SkillResponse(SkillFields, Timestamped):
    pass


class CertificationFields(BaseModel):
    title: str = Field(min_length=1, max_length=200, validation_alias=AliasChoices("title", "name"))
    issuer: str = Field(min_length=1, max_length=200)
    issue_date: date | None = Field(
        default=None, validation_alias=AliasChoices("issue_date", "issued_on")
    )
    expires_on: date | None = None
    credential_id: str | None = Field(default=None, max_length=200)
    credential_url: str | None = Field(default=None, max_length=500)
    image: str | None = Field(default=None, max_length=500)
    description: str = ""
    published: bool = False
    display_order: int = 0


class CertificationCreate(CertificationFields):
    pass


class CertificationUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
        validation_alias=AliasChoices("title", "name"),
    )
    issuer: str | None = Field(default=None, min_length=1, max_length=200)
    issue_date: date | None = Field(
        default=None, validation_alias=AliasChoices("issue_date", "issued_on")
    )
    expires_on: date | None = None
    credential_id: str | None = Field(default=None, max_length=200)
    credential_url: str | None = Field(default=None, max_length=500)
    image: str | None = Field(default=None, max_length=500)
    description: str | None = None
    published: bool | None = None
    display_order: int | None = None


class CertificationResponse(CertificationFields, Timestamped):
    pass


class TeachingActivity(BaseModel):
    type: str = Field(min_length=1, max_length=50)
    startDate: date
    endDate: date
    mode: str | None = Field(default=None, max_length=30)
    notes: str | None = None

    @field_validator("endDate")
    @classmethod
    def end_after_start(cls, value: date, info):
        start = info.data.get("startDate")
        if start and value < start:
            raise ValueError("endDate must not be before startDate")
        return value


class TeachingSessionFields(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    activities: list[TeachingActivity] = Field(min_length=1)
    participantCount: int | None = Field(default=None, ge=0)
    participantLabel: str | None = Field(default=None, max_length=120)
    location: str | None = Field(default=None, max_length=200)
    instructors: list[str] = Field(min_length=1)
    status: str = Field(default="planned", pattern="^(planned|ongoing|completed|cancelled)$")
    notes: str | None = None
    source: str = Field(default="manual", pattern="^(manual|external_ai)$")


class TeachingSessionCreate(TeachingSessionFields):
    pass


class TeachingSessionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=300)
    activities: list[TeachingActivity] | None = None
    participantCount: int | None = Field(default=None, ge=0)
    participantLabel: str | None = Field(default=None, max_length=120)
    location: str | None = Field(default=None, max_length=200)
    instructors: list[str] | None = None
    status: str | None = Field(default=None, pattern="^(planned|ongoing|completed|cancelled)$")
    notes: str | None = None


class TeachingSessionResponse(Timestamped):
    title: str
    activities: list[TeachingActivity]
    participantCount: int | None
    participantLabel: str | None
    location: str | None
    instructors: list[str]
    status: str
    notes: str | None
    source: str


class ArticleFields(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    slug: Slug
    excerpt: str = Field(default="", max_length=600)
    content: str = Field(default="", validation_alias=AliasChoices("content", "body"))
    tags: list[str] = Field(default_factory=list)
    featured: bool = False
    published: bool = False
    published_at: datetime | None = None
    display_order: int = 0


class ArticleCreate(ArticleFields):
    embedding: list[float] | None = Field(default=None, exclude=True)


class ArticleUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    slug: Slug | None = None
    excerpt: str | None = Field(default=None, max_length=600)
    content: str | None = Field(default=None, validation_alias=AliasChoices("content", "body"))
    tags: list[str] | None = None
    featured: bool | None = None
    published: bool | None = None
    published_at: datetime | None = None
    display_order: int | None = None


class ArticleResponse(ArticleFields, Timestamped):
    pass


class DemoFields(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    slug: Slug
    description: str = ""
    model_type: str = Field(min_length=1, max_length=100)
    enabled: bool = True
    display_order: int = 0
    config: dict[str, Any] = Field(default_factory=dict)


class DemoCreate(DemoFields):
    pass


class DemoUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    slug: Slug | None = None
    description: str | None = None
    model_type: str | None = Field(default=None, min_length=1, max_length=100)
    enabled: bool | None = None
    display_order: int | None = None
    config: dict[str, Any] | None = None


class DemoResponse(DemoFields, Timestamped):
    pass


class ContactCategory(StrEnum):
    AI_MACHINE_LEARNING = "AI / Machine Learning"
    GENERATIVE_AI_RAG = "Generative AI / RAG"
    AI_AGENT = "AI Agent"
    COMPUTER_VISION = "Computer Vision"
    DATA_SCIENCE = "Data Science"
    AI_CONSULTING = "AI Consulting"
    AI_TRAINING = "AI Training"
    OTHER = "Other"


class ContactStatus(StrEnum):
    NEW = "new"
    READ = "read"
    REPLIED = "replied"
    ARCHIVED = "archived"


class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    company: str | None = Field(default=None, max_length=200)
    email: EmailStr
    subject: str = Field(default="Portfolio inquiry", min_length=1, max_length=200)
    category: ContactCategory
    budget_range: str | None = Field(default=None, max_length=100)
    timeline: str | None = Field(default=None, max_length=150)
    message: str = Field(min_length=20, max_length=5000)
    website: str = Field(default="", max_length=500, exclude=True)

    @field_validator("name", "company", "budget_range", "timeline", "message", mode="before")
    @classmethod
    def strip_strings(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class ContactResponse(Timestamped):
    name: str
    company: str | None
    email: EmailStr
    subject: str
    category: ContactCategory
    budget_range: str | None
    timeline: str | None
    message: str
    status: ContactStatus


class ContactStatusUpdate(BaseModel):
    status: ContactStatus


EventType = Literal[
    "homepage_view",
    "project_view",
    "case_study_view",
    "demo_open",
    "demo_run",
    "contact_submission",
    "page_view",
    "demo_started",
]


class EventCreate(BaseModel):
    event: EventType = Field(validation_alias=AliasChoices("event", "event_type"))
    route: str | None = Field(
        default=None, max_length=500, validation_alias=AliasChoices("route", "path")
    )
    entity_slug: str | None = Field(default=None, max_length=200)
    session: str | None = Field(
        default=None, max_length=200, validation_alias=AliasChoices("session", "session_id")
    )


class EventAccepted(BaseModel):
    event: EventType
    route: str | None
    recorded: bool
    timestamp: datetime


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=8, max_length=256)
    new_password: str = Field(min_length=16, max_length=256)


class ServiceFields(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    slug: Slug
    short_description: str = Field(default="", max_length=500)
    description: str = ""
    icon: str | None = Field(default=None, max_length=500)
    cta_label: str | None = Field(default=None, max_length=120)
    cta_url: str | None = Field(default=None, max_length=500)
    published: bool = False
    display_order: int = 0


class ServiceCreate(ServiceFields):
    pass


class ServiceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    slug: Slug | None = None
    short_description: str | None = Field(default=None, max_length=500)
    description: str | None = None
    icon: str | None = Field(default=None, max_length=500)
    cta_label: str | None = Field(default=None, max_length=120)
    cta_url: str | None = Field(default=None, max_length=500)
    published: bool | None = None
    display_order: int | None = None


class ServiceResponse(ServiceFields, Timestamped):
    pass


class MediaResponse(Timestamped):
    original_name: str
    filename: str
    url: str
    content_type: str
    size: int
    alt_text: str | None


class SiteSettingsFields(BaseModel):
    site_name: str = Field(default="Derajat Salim Wibowo", min_length=1, max_length=200)
    logo: str | None = Field(default=None, max_length=500)
    favicon: str | None = Field(default=None, max_length=500)
    profile_image: str | None = Field(default=None, max_length=500)
    hero_eyebrow: str | None = Field(default=None, max_length=200)
    hero_title: str | None = Field(default=None, max_length=300)
    hero_description: str | None = None
    about_title: str | None = Field(default=None, max_length=300)
    about_description: str | None = None
    contact_email: EmailStr | None = None
    linkedin_url: str | None = Field(default=None, max_length=500)
    github_url: str | None = Field(default=None, max_length=500)
    resume_url: str | None = Field(default=None, max_length=500)
    cv_url: str | None = Field(default=None, max_length=500)
    default_og_image: str | None = Field(default=None, max_length=500)
    footer_text: str | None = Field(default=None, max_length=500)


class SiteSettingsUpdate(SiteSettingsFields):
    pass


class SiteSettingsResponse(SiteSettingsFields, Timestamped):
    pass
