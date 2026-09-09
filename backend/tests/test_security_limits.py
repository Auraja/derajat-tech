from __future__ import annotations

from pathlib import Path

from fastapi import Request
from fastapi.testclient import TestClient

from app.core.rate_limit import client_key


def request_from(peer: str, forwarded: str) -> Request:
    return Request(
        {
            "type": "http",
            "method": "GET",
            "scheme": "http",
            "path": "/",
            "query_string": b"",
            "headers": [(b"x-real-ip", forwarded.encode())],
            "client": (peer, 1234),
            "server": ("api", 8000),
        }
    )


def test_client_ip_is_accepted_only_from_the_exact_proxy() -> None:
    assert client_key(request_from("172.30.10.2", "198.51.100.10")) == "198.51.100.10"
    assert client_key(request_from("203.0.113.9", "198.51.100.10")) == "203.0.113.9"


def test_nginx_preserves_cloudflare_client_identity_for_the_trusted_api_proxy() -> None:
    config = (Path(__file__).parents[2] / "nginx.conf").read_text()
    assert "map $http_cf_connecting_ip $client_ip" in config
    assert "proxy_set_header X-Real-IP $client_ip;" in config


def test_public_events_are_rate_limited(client: TestClient) -> None:
    payload = {"event_type": "page_view", "path": "/"}
    for _ in range(3):
        assert client.post("/api/v1/events", json=payload).status_code == 202
    assert client.post("/api/v1/events", json=payload).status_code == 429
