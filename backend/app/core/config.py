from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", extra="ignore", case_sensitive=True, enable_decoding=False
    )

    DATABASE_URL: str
    JWT_SECRET: str = Field(min_length=32)
    COOKIE_SECURE: bool = True
    CORS_ORIGINS: list[str] = ["https://derajat.tech", "https://www.derajat.tech"]
    TRUSTED_HOSTS: list[str] = ["derajat.tech", "www.derajat.tech", "localhost", "127.0.0.1"]
    ACCESS_TOKEN_MINUTES: int = Field(default=60, ge=5, le=1440)
    CONTACT_RATE_LIMIT: int = Field(default=5, ge=1, le=100)

    COOKIE_NAME: str = "derajat_session"
    COOKIE_SAMESITE: Literal["lax", "strict", "none"] = "lax"
    LOGIN_RATE_LIMIT: int = Field(default=5, ge=1, le=100)
    EVENT_RATE_LIMIT: int = Field(default=60, ge=1, le=1000)
    RATE_LIMIT_WINDOW_SECONDS: int = Field(default=60, ge=1, le=3600)
    TRUSTED_PROXY_CIDRS: list[str] = []
    MEDIA_ROOT: Path = Path("/var/lib/derajat-tech/media")
    MEDIA_MAX_BYTES: int = Field(default=5_000_000, ge=1024, le=20_000_000)

    @field_validator("CORS_ORIGINS", "TRUSTED_HOSTS", "TRUSTED_PROXY_CIDRS", mode="before")
    @classmethod
    def parse_csv(cls, value: object) -> object:
        if isinstance(value, str):
            text = value.strip()
            if text.startswith("["):
                return value
            return [item.strip() for item in text.split(",") if item.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
