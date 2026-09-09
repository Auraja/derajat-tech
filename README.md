# derajat.tech — Dynamic AI Portfolio

Dynamic portfolio and AI demonstration platform for **Derajat Salim Wibowo — AI Engineer & Solutions Consultant**. The existing React visual identity and Three.js hero are retained; portfolio content, inquiries, AI demos, and lightweight analytics are served by a modular FastAPI/PostgreSQL backend.

## Architecture

```text
Browser / Cloudflare Tunnel
          |
          v
 derajat-web (nginx + React/Vite, 127.0.0.1:8080)
          |
          v
 derajat-api (FastAPI, internal :8000)
          |
          v
 derajat-db (PostgreSQL 16 + pgvector, internal :5432)
```

Only `derajat-web` publishes a host port. The web/API edge network is unexposed except for that loopback binding, while PostgreSQL is isolated on a separate internal data network. No Redis, queue, object store, or always-loaded AI worker is used.

## Project structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/                 # public, authentication, and admin routes
│   │   ├── core/                # settings, database, and security
│   │   ├── models/              # SQLAlchemy entities
│   │   ├── repositories/        # persistence queries
│   │   ├── schemas/             # Pydantic request/response contracts
│   ├── migrations/              # Alembic migrations, including pgvector
│   └── tests/                   # critical API paths
├── portfolio-ai/                # existing React/Vite design + dynamic pages
├── scripts/                     # smoke/deployment helpers
├── docker-compose.yml
├── Dockerfile                   # frontend build + nginx runtime
└── nginx.conf                   # SPA routing + same-origin API proxy
```

## Environment

```bash
cp .env.example .env
chmod 600 .env
```

Generate secrets instead of reusing the examples:

```bash
openssl rand -hex 32   # POSTGRES_PASSWORD
openssl rand -hex 32   # JWT_SECRET
```

Required values:

| Variable | Purpose |
|---|---|
| `POSTGRES_DB` | PostgreSQL database name |
| `POSTGRES_USER` | PostgreSQL application user |
| `POSTGRES_PASSWORD` | PostgreSQL password; must be replaced |
| `JWT_SECRET` | JWT signing key; minimum 32 random bytes |
| `CORS_ORIGINS` | Comma-separated browser origins |
| `TRUSTED_HOSTS` | Comma-separated accepted hosts |

Operational values:

| Variable | Default/example | Purpose |
|---|---:|---|
| `WEB_PORT` | `8080` | Loopback host port for nginx |
| `ACCESS_TOKEN_MINUTES` | `480` | Admin session lifetime |
| `COOKIE_SECURE` | `true` | HTTPS-only admin cookie in production |
| `COOKIE_SAMESITE` | `lax` | Cross-site cookie policy |
| `CONTACT_RATE_LIMIT` | `5` | Per-client inquiry limit in the configured window |
| `LOGIN_RATE_LIMIT` | `5` | Per-client failed-login limit |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | In-memory rate-limit window |


Never commit `.env` or bootstrap credentials.

## Start and update

```bash
docker compose config
docker compose up -d --build
docker compose ps
docker compose logs -f
```

The API container applies Alembic migrations and idempotent seed data before starting. Initial content maps the existing portfolio sections into database-backed projects, skills, experience, certifications, and articles.

For routine updates:

```bash
git pull --ff-only
docker compose build api web
docker compose up -d --no-deps api
docker compose up -d --no-deps web
docker compose ps
curl -fsS http://127.0.0.1:${WEB_PORT:-8080}/health
```

The existing Cloudflare Tunnel should continue targeting `http://127.0.0.1:8080`. This repository does not modify Cloudflare configuration.

## Database migrations and seed

```bash
docker compose exec api alembic upgrade head
docker compose exec api python -m app.cli seed
```

Inspect the current revision:

```bash
docker compose exec api alembic current
```

The named volume `derajat-db-data` persists PostgreSQL data across image rebuilds and container recreation. Back up that volume/database before destructive schema work.

## Create an administrator

Do not put an admin password in `.env` or shell history. Read it without echo and pass it only to the one-time command:

```bash
read -rsp 'Admin password: ' ADMIN_PASSWORD; printf '\n'
docker compose exec -e ADMIN_PASSWORD="$ADMIN_PASSWORD" api \
  python -m app.cli create-admin \
  --email you@example.com \
  --name "Derajat Salim Wibowo"
unset ADMIN_PASSWORD
```

Open `/admin`, sign in, and rotate the password from **Settings** if the bootstrap value was shared through any temporary channel.

## Local development

### API

```bash
cd backend
uv sync --dev
export DATABASE_URL='postgresql+psycopg://derajat:YOUR_LOCAL_PASSWORD@127.0.0.1:5432/derajat_portfolio'
export JWT_SECRET="$(openssl rand -hex 32)"
uv run alembic upgrade head
uv run python -m app.cli seed
uv run uvicorn app.main:app --reload
```

Use a dedicated local PostgreSQL database; `DATABASE_URL` and `JWT_SECRET` are required rather than silently falling back to repository defaults. The test suite sets isolated SQLite databases and test-only secrets and does not need Docker.

### Frontend

```bash
cd portfolio-ai
npm ci
npm run dev
```

Vite proxies `/api` to the development API. The production nginx image proxies the same paths, so frontend code always uses same-origin URLs.

## Testing and production checks

```bash
cd backend
uv sync --dev
uv run pytest -q
uv run ruff check .

cd ../portfolio-ai
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

Runtime smoke checks:

```bash
curl -fsS http://127.0.0.1:8080/health
curl -fsS http://127.0.0.1:8080/api/v1/projects
curl -fsS http://127.0.0.1:8080/api/v1/demos
```

## Adding an AI demo

1. Add a `demo_models` row through **Admin → AI Demos**.
2. Create a service package under `backend/app/services/ai/<demo_slug>/`.
3. Keep preprocessing, classifier/detector adapters, orchestration, and response mapping separate.
4. Define a stable API response before connecting a model.
5. Validate file size, extension, MIME type, signature, and decoded content before inference.
6. Lazy-load model weights on the first request; do not load them at API startup.
7. Record only timing and non-sensitive result metadata in `demo_runs`.
8. Add public UI under `/lab/<demo_slug>` and validation tests.

## Security notes

- Passwords are hashed with Argon2; raw passwords are never stored.
- Admin authentication uses a signed, HttpOnly cookie with configurable Secure/SameSite behavior.
- Admin endpoints are server-protected, not merely hidden in the UI.
- Public inquiry and analytics payloads are validated; sensitive public endpoints are rate-limited without invasive tracking.
- The contact form contains a lightweight honeypot.
- ORM queries are parameterized.

- PostgreSQL is not published on the host.
