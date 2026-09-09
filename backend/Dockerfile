FROM ghcr.io/astral-sh/uv:0.11.6 AS uv

FROM python:3.13-slim
WORKDIR /app
COPY --from=uv /uv /uvx /bin/
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY . .
RUN uv sync --frozen --no-dev \
    && groupadd --system --gid 10001 derajat \
    && useradd --system --uid 10001 --gid derajat --home-dir /app derajat \
    && chown -R derajat:derajat /app
USER derajat
ENV PATH="/app/.venv/bin:$PATH" PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
EXPOSE 8000
CMD ["sh", "-c", "alembic upgrade head && python -m app.cli seed && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
