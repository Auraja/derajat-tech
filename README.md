# derajat.tech — AI Engineering Portfolio

The personal portfolio and project showcase of **Derajat Salim Wibowo**, focused on AI engineering, software products, and practical technology solutions.

The site keeps the original visual identity while adding a content management system, public project pages, contact handling, analytics, and a foundation for interactive AI demonstrations.

## Highlights

- Portfolio pages for projects, skills, experience, certifications, and articles
- Admin area for managing portfolio content without editing the frontend
- Public contact form with validation and rate limiting
- AI demo catalog ready for future model integrations
- PostgreSQL persistence with vector-search support
- Responsive React/Vite frontend
- FastAPI backend with authentication and role-aware admin routes
- Docker-based deployment with same-origin API routing
- Cloudflare Tunnel-friendly setup for public hosting

## Product structure

```text
Visitor
  |
Portfolio website
  |
FastAPI application
  |
PostgreSQL database
```

Visitors see the portfolio and public content. The admin area is protected separately and is used to manage projects, articles, site settings, inquiries, and AI demo entries.

The application is intentionally modular: a new AI demo can be added without changing the rest of the portfolio experience. Model files and external providers are not bundled into the base deployment.

## Quick start with Docker

Requirements: Docker Engine and Docker Compose v2.

```bash
cp .env.example .env
chmod 600 .env
openssl rand -hex 32   # use one generated value for POSTGRES_PASSWORD
openssl rand -hex 32   # use another generated value for JWT_SECRET

docker compose config
docker compose up -d --build
docker compose ps
```

The site is available on the configured loopback port, `8080` by default:

```text
http://127.0.0.1:8080
```

Create an administrator through the application CLI. Do not put production passwords in `.env` or shell history.

## Configuration

Required values include:

- `POSTGRES_DB` — database name
- `POSTGRES_USER` — application database user
- `POSTGRES_PASSWORD` — generated database password
- `JWT_SECRET` — long, random signing secret
- `CORS_ORIGINS` — allowed browser origins
- `TRUSTED_HOSTS` — accepted host names

Keep `.env`, database volumes, uploads, and backups outside Git. Use different secrets for each environment.

## Local development

Backend:

```bash
cd backend
uv sync --dev
uv run alembic upgrade head
uv run python -m app.cli seed
uv run uvicorn app.main:app --reload
```

Frontend:

```bash
cd portfolio-ai
npm ci
npm run dev
```

The development frontend proxies API requests to the local backend. Production uses the same-origin nginx proxy, so the browser does not need to know the internal API hostname.

## Testing

```bash
cd backend
uv run pytest -q
uv run ruff check .

cd ../portfolio-ai
npm test
npm run typecheck
npm run lint
npm run build
```

Basic runtime checks:

```bash
curl -fsS http://127.0.0.1:8080/health
curl -fsS http://127.0.0.1:8080/api/v1/projects
curl -fsS http://127.0.0.1:8080/api/v1/demos
```

## Security and privacy

- Passwords are hashed and never stored in plain text.
- Admin sessions use protected cookies.
- Public forms are validated and rate-limited.
- PostgreSQL is kept off the host network in the default deployment.
- Uploaded content and secrets are not committed to the repository.
- AI demo integrations should log only non-sensitive result metadata.

## Project status

This is an active portfolio platform and a production-like AI engineering project. The portfolio CMS and public content flow are available; additional AI demos can be added as independent modules when their models and data requirements are ready.
