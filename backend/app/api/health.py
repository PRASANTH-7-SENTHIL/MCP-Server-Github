"""Health-check endpoints for service monitoring and readiness checks."""

from datetime import datetime, timezone
from typing import Dict

from fastapi import APIRouter
from pydantic import BaseModel

from app.config.settings import get_settings

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    """Structured health-check response."""

    status: str
    service: str
    version: str
    environment: str
    timestamp: str
    checks: Dict[str, str]


@router.get("/health", response_model=HealthResponse, summary="Service health check")
async def health_check() -> HealthResponse:
    """Verify the backend API and local knowledge base availability."""
    settings = get_settings()
    knowledge_path = settings.resolved_knowledge_dir
    expected_files = [
        "profile.json",
        "education.json",
        "skills.json",
        "projects.json",
        "experience.json",
        "achievements.json",
        "certifications.json",
        "github.json",
    ]
    missing = [f for f in expected_files if not (knowledge_path / f).is_file()]

    knowledge_status = "ok" if knowledge_path.is_dir() and not missing else "degraded"
    gemini_status = (
        "configured"
        if settings.gemini_api_key and settings.gemini_api_key != "your_gemini_api_key_here"
        else "not_configured"
    )
    github_status = (
        "configured"
        if settings.github_username
        and settings.github_username != "your_github_username_here"
        else "placeholder"
    )

    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc).isoformat(),
        checks={
            "api": "ok",
            "knowledge_base": knowledge_status,
            "knowledge_files_found": f"{len(expected_files) - len(missing)}/{len(expected_files)}",
            "gemini_api_key": gemini_status,
            "github_username": github_status,
            "mcp_server": f"mode_{settings.mcp_transport_mode}",
        },
    )
