from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from ipaddress import ip_address, ip_network

from fastapi import HTTPException, Request, status

from app.core.config import get_settings

_lock = threading.Lock()
_attempts: dict[str, deque[float]] = defaultdict(deque)


def client_key(request: Request) -> str:
    peer = request.client.host if request.client else "unknown"
    try:
        trusted = any(
            ip_address(peer) in ip_network(cidr, strict=False)
            for cidr in get_settings().TRUSTED_PROXY_CIDRS
        )
    except ValueError:
        trusted = False
    if trusted:
        forwarded = request.headers.get("x-real-ip", "").strip()
        try:
            return str(ip_address(forwarded))
        except ValueError:
            pass
    return peer


def check_rate_limit(namespace: str, key: str, limit: int) -> None:
    now = time.monotonic()
    window = get_settings().RATE_LIMIT_WINDOW_SECONDS
    bucket_key = f"{namespace}:{key}"
    with _lock:
        bucket = _attempts[bucket_key]
        while bucket and bucket[0] <= now - window:
            bucket.popleft()
        if len(bucket) >= limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please try again later.",
                headers={"Retry-After": str(window)},
            )
        bucket.append(now)


def reset_rate_limits() -> None:
    with _lock:
        _attempts.clear()
