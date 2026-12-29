"""FastAPI entry point for the MCP Server for GitHub backend.

In production (Render), this single ASGI service exposes:
- GET  /health         (Render health check)
- GET  /api/health     (Detailed health status)
- POST /api/chat       (Option A: Gemini AI recruiter chatbot)
- GET  /api/mcp/tools  (Live MCP tool discovery)
- GET  /api/github/*   (Option C: Read-only GitHub API via MCP)
- *    /mcp            (Option B: Remote MCP Streamable HTTP endpoint)
"""

import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncGenerator, Dict

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Ensure repo root is importable for the centralized mcp_server package
_ROOT_DIR = Path(__file__).resolve().parents[2]
if str(_ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(_ROOT_DIR))

from app.api.chat import router as chat_router
from app.api.github import router as github_router
from app.api.health import HealthResponse, health_check
from app.api.health import router as health_router
from app.config.settings import get_settings
from app.middleware.rate_limit import (
    SlidingWindowRateLimiter,
    get_client_ip,
    rate_limit_exceeded_response,
)

settings = get_settings()
rate_limiter = SlidingWindowRateLimiter(limit_per_minute=settings.rate_limit_per_minute)

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


def _build_embedded_mcp():
    """Build the centralized FastMCP server configured for reverse-proxy hosting."""
    from mcp_server.config.settings import MCPServerSettings
    from mcp_server.server import create_mcp_server

    mcp_settings = MCPServerSettings(
        knowledge_dir=str(settings.resolved_knowledge_dir),
        github_username=settings.github_username,
        github_token=settings.github_token,
        github_api_base_url=settings.github_api_base_url,
        mcp_disable_dns_rebinding_protection=True,
    )
    return create_mcp_server(mcp_settings, streamable_http_path="/mcp")


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    embedded_mcp = _build_embedded_mcp() if settings.mount_mcp_in_app else None
    mcp_http_app = embedded_mcp.streamable_http_app() if embedded_mcp else None

    @asynccontextmanager
    async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
        logger.info(
            "Starting %s v%s (%s)",
            settings.app_name,
            settings.app_version,
            settings.active_env,
        )
        logger.info("Knowledge base path: %s", settings.resolved_knowledge_dir)
        logger.info("Allowed CORS origins: %s", settings.cors_origins)

        if embedded_mcp is not None:
            async with embedded_mcp.session_manager.run():
                logger.info("Embedded MCP Streamable HTTP endpoint active at /mcp")
                yield
        else:
            yield

        logger.info("Shutting down %s", settings.app_name)

    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Production backend for MCP Server for GitHub. "
            "Exposes the Gemini recruiter chatbot (/api/chat), GitHub API proxy "
            "(/api/github/*), and centralized remote MCP endpoint (/mcp)."
        ),
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS", "DELETE"],
        allow_headers=["Content-Type", "Authorization", "Mcp-Session-Id"],
        expose_headers=["Mcp-Session-Id"],
    )

    @application.middleware("http")
    async def security_and_limits(request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length and content_length.isdigit():
            if int(content_length) > settings.max_request_size_bytes:
                return JSONResponse(
                    status_code=413,
                    content={"detail": "Request payload exceeds maximum allowed size."},
                )

        path = request.url.path
        if request.method != "OPTIONS" and (
            path.startswith("/api/chat") or path.startswith("/api/github")
        ):
            allowed, retry_after = rate_limiter.check(get_client_ip(request))
            if not allowed:
                return rate_limit_exceeded_response(retry_after)

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=()"
        )
        return response

    application.include_router(health_router, prefix="/api")
    application.include_router(chat_router, prefix="/api")
    application.include_router(github_router, prefix="/api")

    @application.get("/health", response_model=HealthResponse, tags=["health"], summary="Render health check")
    async def root_health() -> HealthResponse:
        return await health_check()

    @application.get("/", tags=["root"], summary="Root service info")
    async def root() -> Dict[str, str]:
        return {
            "service": settings.app_name,
            "version": settings.app_version,
            "environment": settings.active_env,
            "health": "/health",
            "api_health": "/api/health",
            "chat": "/api/chat",
            "mcp_endpoint": "/mcp",
            "mcp_tools": "/api/mcp/tools",
            "docs": "/docs",
        }

    # Mount the exact /mcp route from FastMCP without trailing-slash redirect
    if mcp_http_app is not None:
        for route in mcp_http_app.routes:
            if getattr(route, "path", None) == "/mcp":
                application.router.routes.append(route)

    return application


app = create_app()
