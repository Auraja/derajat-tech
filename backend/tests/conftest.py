from __future__ import annotations

import os
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete

TEST_DB = Path(__file__).parent / "test.sqlite3"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"
os.environ["JWT_SECRET"] = "test-secret-at-least-32-characters-long"
os.environ["COOKIE_SECURE"] = "false"
os.environ["CORS_ORIGINS"] = "http://testserver"
os.environ["TRUSTED_HOSTS"] = "testserver"
os.environ["CONTACT_RATE_LIMIT"] = "2"
os.environ["LOGIN_RATE_LIMIT"] = "3"
os.environ["EVENT_RATE_LIMIT"] = "3"
os.environ["TRUSTED_PROXY_CIDRS"] = "172.30.10.2/32"


from app.core.database import Base, engine, session_scope  # noqa: E402
from app.core.rate_limit import reset_rate_limits  # noqa: E402
from app.main import app  # noqa: E402
from app.models import User  # noqa: E402
from app.services.auth import hash_password  # noqa: E402


@pytest.fixture(autouse=True)
def clean_database() -> Iterator[None]:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    reset_rate_limits()
    with session_scope() as db:
        db.execute(delete(User))
        db.add(
            User(
                email="admin@example.com",
                password_hash=hash_password("correct horse battery staple"),
                display_name="Admin",
                is_active=True,
            )
        )
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def admin_client(client: TestClient) -> TestClient:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "correct horse battery staple"},
    )
    assert response.status_code == 200
    assert response.cookies.get("derajat_session")
    client.headers["Origin"] = "http://testserver"
    return client
