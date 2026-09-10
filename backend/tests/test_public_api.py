from __future__ import annotations

from fastapi.testclient import TestClient


def test_health_routes(client: TestClient) -> None:
    for path in ("/health", "/api/v1/health"):
        response = client.get(path)
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


def test_public_projects_only_show_published_and_support_slug(
    client: TestClient, admin_client: TestClient
) -> None:
    draft = admin_client.post(
        "/api/v1/admin/projects",
        json={
            "title": "Private Prototype",
            "slug": "private-prototype",
            "short_description": "Not ready",
            "problem": "A private problem",
            "solution": "Draft solution",
            "technical_details": "Draft details",
            "stack": ["FastAPI"],
            "metrics": {"accuracy": "95%"},
            "published": False,
            "featured": True,
            "display_order": 2,
        },
    )
    assert draft.status_code == 201
    published = admin_client.post(
        "/api/v1/admin/projects",
        json={
            "title": "Enterprise Knowledge RAG",
            "slug": "enterprise-knowledge-rag",
            "short_description": "Grounded internal knowledge retrieval",
            "problem": "Find reliable answers across internal documents",
            "solution": "A citation-first retrieval workflow",
            "technical_details": "Hybrid retrieval and structured generation.",
            "stack": ["Python", "FastAPI"],
            "metrics": {"citation_coverage": "95%"},
            "published": True,
            "featured": True,
            "display_order": 1,
            "github_url": "https://github.com/Auraja",
            "demo_url": "/lab",
            "thumbnail": "/images/selected-work-v2.webp",
        },
    )
    assert published.status_code == 201

    listing = client.get("/api/v1/projects")
    assert listing.status_code == 200
    assert [item["slug"] for item in listing.json()] == ["enterprise-knowledge-rag"]
    assert listing.json()[0]["stack"] == ["Python", "FastAPI"]

    detail = client.get("/api/v1/projects/enterprise-knowledge-rag")
    assert detail.status_code == 200
    assert detail.json()["metrics"] == {"citation_coverage": "95%"}
    assert client.get("/api/v1/projects/private-prototype").status_code == 404


def test_public_articles_demos_and_home_are_published_only(
    client: TestClient, admin_client: TestClient
) -> None:
    article = admin_client.post(
        "/api/v1/admin/articles",
        json={
            "title": "RAG Evaluation",
            "slug": "rag-evaluation",
            "excerpt": "Practical retrieval evaluation",
            "body": "Long-form article",
            "tags": ["RAG"],
            "published": True,
            "featured": True,
            "display_order": 1,
        },
    )
    assert article.status_code == 201
    demo = admin_client.post(
        "/api/v1/admin/demos",
        json={
            "name": "Prompt Playground",
            "slug": "prompt-playground",
            "description": "Explore structured prompting patterns",
            "model_type": "language-model",
            "enabled": True,
            "display_order": 1,
            "config": {"modes": ["structured-output"]},
        },
    )
    assert demo.status_code == 201

    assert client.get("/api/v1/articles").json()[0]["slug"] == "rag-evaluation"
    assert client.get("/api/v1/articles/rag-evaluation").status_code == 200
    assert client.get("/api/v1/demos").json()[0]["slug"] == "prompt-playground"
    home = client.get("/api/v1/content/home")
    assert home.status_code == 200
    assert set(home.json()) == {
        "projects",
        "featured_projects",
        "experiences",
        "skills",
        "certifications",
        "articles",
        "featured_articles",
        "demos",
        "services",
        "credentials",
        "site_settings",
    }
    assert home.json()["featured_articles"][0]["slug"] == "rag-evaluation"
    assert home.json()["demos"][0]["slug"] == "prompt-playground"
