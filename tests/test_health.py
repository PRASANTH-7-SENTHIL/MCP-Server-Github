"""Phase 1 smoke tests for the FastAPI backend health check and knowledge base."""

import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402

client = TestClient(app)


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "MCP Server for GitHub"
    assert data["health"] == "/health"
    assert data["api_health"] == "/api/health"
    assert data["mcp_endpoint"] == "/mcp"


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["checks"]["api"] == "ok"
    assert data["checks"]["knowledge_base"] == "ok"
    assert data["checks"]["knowledge_files_found"] == "8/8"
