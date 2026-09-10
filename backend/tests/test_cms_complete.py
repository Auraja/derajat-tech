from __future__ import annotations


def test_services_settings_and_published_credentials(admin_client, client):
    service = admin_client.post(
        "/api/v1/admin/services",
        json={"title": "AI Consulting", "slug": "ai-consulting", "published": True},
    )
    assert service.status_code == 201
    settings = admin_client.put(
        "/api/v1/admin/settings",
        json={"site_name": "Derajat", "hero_title": "Practical AI"},
    )
    assert settings.status_code == 200
    credential = admin_client.post(
        "/api/v1/admin/certifications",
        json={"title": "ML", "issuer": "Issuer", "published": True},
    )
    assert credential.status_code == 201
    home = client.get("/api/v1/content/home")
    assert home.status_code == 200
    assert home.json()["services"][0]["slug"] == "ai-consulting"
    assert home.json()["settings"]["hero_title"] == "Practical AI"
    assert home.json()["certifications"][0]["published"] is True


def test_media_upload_is_randomized_and_cannot_delete_used(admin_client, monkeypatch, tmp_path):
    from app.api import admin

    monkeypatch.setattr(admin, "UPLOAD_DIR", tmp_path)
    upload = admin_client.post(
        "/api/v1/admin/media",
        files={"file": ("../../logo.png", b"\x89PNG\r\n\x1a\n", "image/png")},
    )
    assert upload.status_code == 201
    asset = upload.json()
    assert asset["filename"] != "logo.png"
    assert (tmp_path / asset["filename"]).exists()
    project = admin_client.post(
        "/api/v1/admin/projects",
        json={"title": "Work", "slug": "work", "thumbnail": asset["url"]},
    )
    assert project.status_code == 201
    blocked = admin_client.delete(f"/api/v1/admin/media/{asset['id']}")
    assert blocked.status_code == 409


def test_message_status_values_are_exact(admin_client, client):
    created = client.post(
        "/api/v1/contact",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "subject": "Hello",
            "category": "Other",
            "message": "This is a sufficiently long message.",
        },
    )
    assert created.status_code == 201
    item_id = created.json()["id"]
    assert (
        admin_client.patch(f"/api/v1/admin/messages/{item_id}", json={"status": "read"}).status_code
        == 200
    )
    assert (
        admin_client.patch(
            f"/api/v1/admin/messages/{item_id}", json={"status": "closed"}
        ).status_code
        == 422
    )
