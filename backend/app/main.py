from __future__ import annotations

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.engagement import router as engagement_router
from app.api.public import router as public_router
from app.core.config import get_settings
from app.core.database import SessionLocal

settings = get_settings()
app = FastAPI(title="derajat.tech API", version="1.0.0")
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR, check_dir=False), name="uploads")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(public_router, prefix="/api/v1")
app.include_router(engagement_router, prefix="/api/v1")

app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.TRUSTED_HOSTS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.middleware("http")
async def enforce_admin_origin(request: Request, call_next):  # type: ignore[no-untyped-def]
    unsafe = request.method not in {"GET", "HEAD", "OPTIONS"}
    cookie_authenticated = settings.COOKIE_NAME in request.cookies
    protected = request.url.path.startswith("/api/v1/admin") or request.url.path.endswith(
        "/auth/logout"
    )
    if unsafe and cookie_authenticated and protected:
        origin = request.headers.get("origin")
        allowed = set(settings.CORS_ORIGINS)
        allowed.add(str(request.base_url).rstrip("/"))
        if origin not in allowed:
            return JSONResponse(
                status_code=status.HTTP_403_FORBIDDEN,
                content={"detail": "Origin not allowed"},
            )
    return await call_next(request)


@app.get("/health")
def root_health() -> dict[str, str]:
    with SessionLocal() as db:
        db.execute(text("SELECT 1"))
    return {"status": "ok"}


@app.get("/api/v1/health")
def api_health() -> dict[str, str]:
    with SessionLocal() as db:
        db.execute(text("SELECT 1"))
    return {"status": "ok"}
