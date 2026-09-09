from __future__ import annotations

from fastapi.testclient import TestClient


def valid_contact() -> dict[str, str]:
    return {
        "name": "Ada Lovelace",
        "company": "Analytical Engines Ltd",
        "email": "ada@example.com",
        "category": "AI / Machine Learning",
        "budget_range": "10k-25k",
        "timeline": "Q4 2026",
        "message": "I would like to discuss an applied AI system for our organization.",
        "website": "",
    }


def test_contact_submission_honeypot_messages_and_status(
    client: TestClient, admin_client: TestClient
) -> None:
    accepted = client.post("/api/v1/contact", json=valid_contact())
    assert accepted.status_code == 201
    assert accepted.json()["status"] == "new"

    spam = valid_contact() | {"email": "bot@example.com", "website": "https://spam.invalid"}
    hidden = client.post("/api/v1/contact", json=spam)
    assert hidden.status_code == 202

    messages = admin_client.get("/api/v1/admin/messages")
    assert messages.status_code == 200
    assert len(messages.json()) == 1
    message_id = messages.json()[0]["id"]
    patched = admin_client.patch(
        f"/api/v1/admin/messages/{message_id}", json={"status": "contacted"}
    )
    assert patched.status_code == 200
    assert patched.json()["status"] == "contacted"


def test_contact_validation_and_rate_limit_cannot_be_bypassed_by_forwarded_ip(
    client: TestClient,
) -> None:
    invalid = valid_contact() | {"message": "short"}
    assert client.post("/api/v1/contact", json=invalid).status_code == 422

    assert (
        client.post(
            "/api/v1/contact", json=valid_contact(), headers={"x-forwarded-for": "1.1.1.1"}
        ).status_code
        == 201
    )
    second = valid_contact() | {"email": "ada2@example.com"}
    assert (
        client.post(
            "/api/v1/contact", json=second, headers={"x-forwarded-for": "2.2.2.2"}
        ).status_code
        == 201
    )
    third = valid_contact() | {"email": "ada3@example.com"}
    limited = client.post("/api/v1/contact", json=third, headers={"x-forwarded-for": "3.3.3.3"})
    assert limited.status_code == 429


def test_events_are_privacy_minimal_and_analytics_aggregate(
    client: TestClient, admin_client: TestClient
) -> None:
    for event_type in ("page_view", "project_view", "demo_started"):
        response = client.post(
            "/api/v1/events",
            json={
                "event_type": event_type,
                "path": "/work",
                "entity_slug": "enterprise-knowledge-rag",
                "session_id": "anonymous-browser-id",
            },
        )
        assert response.status_code == 202

    analytics = admin_client.get("/api/v1/admin/analytics")
    assert analytics.status_code == 200
    data = analytics.json()
    assert data["total_events"] == 3
    assert data["events_by_type"] == {
        "demo_started": 1,
        "page_view": 1,
        "project_view": 1,
    }
    overview = admin_client.get("/api/v1/admin/overview").json()
    assert overview["events"] == 3
    assert {
        "total_portfolio_views",
        "total_demo_runs",
        "total_messages",
        "popular_project",
        "popular_demo",
        "recent_messages",
    } <= set(overview)
