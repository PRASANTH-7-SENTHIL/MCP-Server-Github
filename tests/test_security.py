"""Phase 6 security, rate limiting, validation, and secret-hygiene tests."""

from __future__ import annotations

import re
import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app, rate_limiter  # noqa: E402
from app.middleware.rate_limit import SlidingWindowRateLimiter  # noqa: E402

client = TestClient(app)


def test_security_headers_present() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert "camera=()" in response.headers["permissions-policy"]


def test_oversized_request_rejected_with_413() -> None:
    huge = "a" * 40000
    response = client.post("/api/chat", json={"message": huge})
    assert response.status_code == 413


def test_chat_rejects_message_over_2000_chars() -> None:
    rate_limiter.reset()
    response = client.post("/api/chat", json={"message": "x" * 2001})
    assert response.status_code == 422


def test_sliding_window_rate_limiter_enforces_limit() -> None:
    limiter = SlidingWindowRateLimiter(limit_per_minute=2, window_seconds=60)
    allowed1, _ = limiter.check("1.2.3.4")
    allowed2, _ = limiter.check("1.2.3.4")
    allowed3, retry_after = limiter.check("1.2.3.4")
    allowed_other, _ = limiter.check("5.6.7.8")

    assert allowed1 is True
    assert allowed2 is True
    assert allowed3 is False
    assert retry_after >= 1
    assert allowed_other is True


def test_render_health_and_embedded_mcp_route() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

    route_paths = {getattr(r, "path", "") for r in app.routes}
    assert "/mcp" in route_paths


def test_production_cors_excludes_localhost_and_wildcard() -> None:
    from app.config.settings import Settings

    prod = Settings(
        ENVIRONMENT="production",
        FRONTEND_URL="https://my-app.vercel.app/",
        ALLOWED_ORIGINS="*,http://localhost:5173,http://127.0.0.1:5173",
    )
    assert prod.cors_origins == ["https://my-app.vercel.app"]


def test_gitignore_excludes_env_and_no_secrets_in_source() -> None:
    gitignore = (ROOT_DIR / ".gitignore").read_text(encoding="utf-8")
    assert ".env" in gitignore

    secret_patterns = [
        re.compile(r"github_pat_[A-Za-z0-9_]{20,}"),
        re.compile(r"ghp_[A-Za-z0-9]{20,}"),
        re.compile(r"AIza[0-9A-Za-z\-_]{25,}"),
        re.compile(r"AQ\.Ab[0-9A-Za-z\-_]{20,}"),
    ]

    scan_dirs = [
        ROOT_DIR / "frontend" / "src",
        ROOT_DIR / "backend" / "app",
        ROOT_DIR / "mcp_server",
        ROOT_DIR / "knowledge",
        ROOT_DIR / "docs",
    ]
    findings = []
    for base in scan_dirs:
        if not base.exists():
            continue
        for file_path in base.rglob("*"):
            if not file_path.is_file() or file_path.suffix in {".png", ".jpg", ".jpeg", ".ico"}:
                continue
            if "__pycache__" in file_path.parts:
                continue
            text = file_path.read_text(encoding="utf-8", errors="ignore")
            for pattern in secret_patterns:
                if pattern.search(text):
                    findings.append(str(file_path.relative_to(ROOT_DIR)))

    assert findings == [], f"Potential secret leaked in tracked files: {findings}"
