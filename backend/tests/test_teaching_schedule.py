from fastapi.testclient import TestClient


def test_teaching_schedule_manual_and_json_import(admin_client: TestClient) -> None:
    manual = admin_client.post(
        "/api/v1/admin/teaching-sessions",
        json={
            "title": "Workshop AI Productivity",
            "activities": [
                {"type": "workshop", "startDate": "2026-09-01", "endDate": "2026-09-02"}
            ],
            "participantCount": 30,
            "participantLabel": "30 Orang",
            "location": "Lampung",
            "instructors": ["Derajat", "Diva"],
            "status": "completed",
            "source": "manual",
        },
    )
    assert manual.status_code == 201
    assert manual.json()["title"] == "Workshop AI Productivity"

    imported = admin_client.post(
        "/api/v1/admin/teaching-sessions/import",
        json={
            "month": 9,
            "year": 2026,
            "sessions": [
                {
                    "title": "Digital Marketing Undip",
                    "activities": [
                        {"type": "training", "startDate": "2026-09-12", "endDate": "2026-09-12"},
                        {
                            "type": "certification",
                            "startDate": "2026-09-19",
                            "endDate": "2026-09-19",
                        },
                    ],
                    "participantCount": 78,
                    "participantLabel": "78 Mahasiswa",
                    "location": "Semarang UNDIP",
                    "instructors": ["Ichsan"],
                    "status": "completed",
                }
            ],
        },
    )
    assert imported.status_code == 201
    assert imported.json()[0]["source"] == "external_ai"
    assert len(admin_client.get("/api/v1/admin/teaching-sessions").json()) == 2


def test_teaching_schedule_rejects_invalid_activity_dates(admin_client: TestClient) -> None:
    response = admin_client.post(
        "/api/v1/admin/teaching-sessions",
        json={
            "title": "Invalid",
            "activities": [
                {"type": "training", "startDate": "2026-09-03", "endDate": "2026-09-01"}
            ],
            "instructors": ["Fikri"],
        },
    )
    assert response.status_code == 422
