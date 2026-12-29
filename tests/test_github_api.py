"""Tests for Phase 5 FastAPI GitHub proxy endpoints backed by MCP."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402

client = TestClient(app)


def test_github_profile_endpoint_uses_mcp_tool() -> None:
    fake_result = {
        "source": "mcp",
        "transport": "streamable-http",
        "tool": "get_github_profile",
        "data": {"username": "prasanth-7-senthil", "public_repos": 21},
    }
    with patch(
        "app.api.github._invoke_github_tool",
        new_callable=AsyncMock,
        return_value=fake_result,
    ) as mock_call:
        resp = client.get("/api/github/profile")

    assert resp.status_code == 200
    assert resp.json()["data"]["public_repos"] == 21
    mock_call.assert_awaited_once_with("get_github_profile", {})


def test_github_repos_endpoint_passes_query_and_limit() -> None:
    fake_result = {
        "source": "mcp",
        "transport": "streamable-http",
        "tool": "search_github_repositories",
        "data": {"username": "prasanth-7-senthil", "total_count": 1, "repositories": []},
    }
    with patch(
        "app.api.github._invoke_github_tool",
        new_callable=AsyncMock,
        return_value=fake_result,
    ) as mock_call:
        resp = client.get("/api/github/repos?query=python&limit=5")

    assert resp.status_code == 200
    mock_call.assert_awaited_once_with(
        "search_github_repositories", {"query": "python", "limit": 5}
    )


def test_github_readme_endpoint_passes_repo_name() -> None:
    fake_result = {
        "source": "mcp",
        "transport": "streamable-http",
        "tool": "get_github_readme",
        "data": {"repo": "demo", "path": "README.md", "content": "# Demo"},
    }
    with patch(
        "app.api.github._invoke_github_tool",
        new_callable=AsyncMock,
        return_value=fake_result,
    ) as mock_call:
        resp = client.get("/api/github/repos/demo/readme")

    assert resp.status_code == 200
    assert resp.json()["data"]["content"] == "# Demo"
    mock_call.assert_awaited_once_with("get_github_readme", {"repo_name": "demo"})
