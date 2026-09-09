from __future__ import annotations

import argparse
import os
from getpass import getpass

from sqlalchemy import select

from app.core.database import session_scope
from app.models import Project, User
from app.services.auth import hash_password

PROJECTS = (
    {
        "title": "Enterprise Knowledge RAG",
        "slug": "enterprise-knowledge-rag",
        "short_description": (
            "A citation-first retrieval architecture for grounded answers "
            "across internal knowledge."
        ),
        "problem": "Teams need reliable answers from fragmented source material.",
        "solution": "Hybrid retrieval, reranking, and cited generation.",
        "technical_details": "FastAPI services with vector-ready PostgreSQL persistence.",
        "stack": ["Python", "FastAPI", "PostgreSQL", "RAG"],
        "published": True,
        "featured": True,
        "display_order": 1,
    },
    {
        "title": "AI Workflow Agent",
        "slug": "ai-workflow-agent",
        "short_description": "A tool-using agent architecture for reliable multi-step automation.",
        "problem": "Operational work spans disconnected systems and manual handoffs.",
        "solution": "Explicit tools, bounded orchestration, and observable execution.",
        "technical_details": "API-based workflow execution with structured state and audit events.",
        "stack": ["AI Agents", "Tool Use", "APIs", "Observability"],
        "published": True,
        "featured": True,
        "display_order": 2,
    },
)


def seed_content() -> None:
    with session_scope() as db:
        for values in PROJECTS:
            if db.scalar(select(Project).where(Project.slug == values["slug"])) is None:
                db.add(Project(**values))


def seed() -> None:
    seed_content()
    print("Seed content is ready.")


def create_admin(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description="Create or update a portfolio administrator")
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", required=True)
    args = parser.parse_args(argv)
    password = os.environ.get("ADMIN_PASSWORD") or getpass("Admin password: ")
    if len(password) < 16:
        raise SystemExit("Admin password must contain at least 16 characters.")

    email = args.email.strip().lower()
    with session_scope() as db:
        user = db.scalar(select(User).where(User.email == email))
        if user is None:
            db.add(
                User(
                    email=email,
                    display_name=args.name.strip(),
                    password_hash=hash_password(password),
                    is_active=True,
                )
            )
        else:
            user.display_name = args.name.strip()
            user.password_hash = hash_password(password)
            user.is_active = True
            user.token_version += 1
    print(f"Administrator ready: {email}")


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    subparsers = parser.add_subparsers(dest="command", required=True)
    create_parser = subparsers.add_parser("create-admin")
    create_parser.add_argument("--email", required=True)
    create_parser.add_argument("--name", required=True)
    subparsers.add_parser("seed")
    args = parser.parse_args()

    if args.command == "seed":
        seed()
    else:
        create_admin(["--email", args.email, "--name", args.name])


if __name__ == "__main__":
    main()
