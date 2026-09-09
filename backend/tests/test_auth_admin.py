from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

PROTECTED_PATHS = [
    "/api/v1/admin/overview",
    "/api/v1/admin/projects",
    "/api/v1/admin/experiences",
    "/api/v1/admin/skills",
    "/api/v1/admin/certifications",
    "/api/v1/admin/articles",
    "/api/v1/admin/demos",
    "/api/v1/admin/messages",
    "/api/v1/admin/analytics",
    "/api/v1/admin/settings",
]


@pytest.mark.parametrize("path", PROTECTED_PATHS)
def test_admin_routes_require_authentication(client: TestClient, path: str) -> None:
    assert client.get(path).status_code == 401


def test_login_me_logout_and_rate_limit(client: TestClient) -> None:
    bad = client.post(
        "/api/v1/auth/login", json={"email": "admin@example.com", "password": "wrong-password"}
    )
    assert bad.status_code == 401
    good = client.post(
        "/api/v1/auth/login",
        json={"email": "ADMIN@example.com", "password": "correct horse battery staple"},
    )
    assert good.status_code == 200
    cookie = good.cookies.get("derajat_session")
    assert cookie
    assert "HttpOnly" in good.headers["set-cookie"]
    assert client.get("/api/v1/auth/me").json()["email"] == "admin@example.com"
    client.headers["Origin"] = "http://testserver"
    assert client.post("/api/v1/auth/logout").status_code == 204
    assert client.get("/api/v1/auth/me").status_code == 401

    for _ in range(4):
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "unknown@example.com", "password": "wrong-password"},
        )
    assert response.status_code == 429


def test_cross_origin_cookie_authenticated_write_is_rejected(
    admin_client: TestClient,
) -> None:
    response = admin_client.post(
        "/api/v1/admin/projects",
        headers={"Origin": "https://attacker.invalid"},
        json={
            "title": "Injected",
            "slug": "injected",
            "short_description": "No",
            "problem": "No",
            "solution": "No",
            "technical_details": "No",
        },
    )
    assert response.status_code == 403


def test_project_full_crud_and_visibility(admin_client: TestClient, client: TestClient) -> None:
    created = admin_client.post(
        "/api/v1/admin/projects",
        json={
            "title": "Agent Platform",
            "slug": "agent-platform",
            "short_description": "Orchestrated tools",
            "problem": "Complex workflows",
            "solution": "A practical agent system",
            "technical_details": "Tool orchestration and auditability",
            "stack": ["Python"],
            "metrics": {"tools": 4},
            "published": False,
            "featured": False,
            "display_order": 8,
            "github_url": "https://github.com/Auraja/example",
        },
    )
    assert created.status_code == 201
    project_id = created.json()["id"]
    assert client.get("/api/v1/projects/agent-platform").status_code == 404

    updated = admin_client.patch(
        f"/api/v1/admin/projects/{project_id}",
        json={"published": True, "featured": True, "display_order": 1},
    )
    assert updated.status_code == 200
    assert updated.json()["published"] is True
    assert updated.json()["short_description"] == "Orchestrated tools"
    assert client.get("/api/v1/projects/agent-platform").status_code == 200
    assert admin_client.get(f"/api/v1/admin/projects/{project_id}").status_code == 200

    assert admin_client.delete(f"/api/v1/admin/projects/{project_id}").status_code == 204
    assert client.get("/api/v1/projects/agent-platform").status_code == 404


@pytest.mark.parametrize(
    ("resource", "payload", "updated_field"),
    [
        (
            "experiences",
            {
                "organization": "AI Lab",
                "role": "AI Engineer",
                "description": "Built applied AI systems",
                "start_date": "2024-01-01",
                "current": True,
                "display_order": 1,
            },
            "role",
        ),
        (
            "skills",
            {"name": "FastAPI", "category": "Backend", "level": 90, "display_order": 1},
            "name",
        ),
        (
            "certifications",
            {
                "title": "Machine Learning",
                "issuer": "Example Institute",
                "issue_date": "2024-01-01",
                "credential_url": "https://example.com/cert",
                "display_order": 1,
            },
            "title",
        ),
        (
            "articles",
            {
                "title": "AI Systems",
                "slug": "ai-systems",
                "excerpt": "System design",
                "body": "Architecture details",
                "tags": ["architecture"],
                "published": False,
                "featured": False,
                "display_order": 1,
            },
            "title",
        ),
        (
            "demos",
            {
                "name": "Vision Demo",
                "slug": "vision-demo",
                "description": "Computer vision",
                "model_type": "vision",
                "enabled": True,
                "display_order": 1,
                "config": {},
            },
            "name",
        ),
    ],
)
def test_content_resource_crud(
    admin_client: TestClient, resource: str, payload: dict[str, object], updated_field: str
) -> None:
    created = admin_client.post(f"/api/v1/admin/{resource}", json=payload)
    assert created.status_code == 201, created.text
    item_id = created.json()["id"]
    assert len(admin_client.get(f"/api/v1/admin/{resource}").json()) == 1
    patched = admin_client.patch(f"/api/v1/admin/{resource}/{item_id}", json={"display_order": 7})
    assert patched.status_code == 200
    assert patched.json()["display_order"] == 7
    assert updated_field in patched.json()
    assert admin_client.delete(f"/api/v1/admin/{resource}/{item_id}").status_code == 204
    assert admin_client.get(f"/api/v1/admin/{resource}").json() == []


def test_settings_and_password_change(admin_client: TestClient, client: TestClient) -> None:
    settings = admin_client.get("/api/v1/admin/settings")
    assert settings.status_code == 200
    assert "jwt_secret" not in settings.text.lower()
    changed = admin_client.post(
        "/api/v1/admin/settings/password",
        json={
            "current_password": "correct horse battery staple",
            "new_password": "a newer and stronger password 123",
        },
    )
    assert changed.status_code == 204
    # Password rotation increments the session version and rejects the old JWT.
    assert client.get("/api/v1/auth/me").status_code == 401
    assert (
        client.post(
            "/api/v1/auth/login",
            json={"email": "admin@example.com", "password": "a newer and stronger password 123"},
        ).status_code
        == 200
    )
