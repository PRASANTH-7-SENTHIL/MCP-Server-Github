"""Tests for the Phase 2 centralized MCP server, tools, resources, and GitHub client."""

from __future__ import annotations

import asyncio
import base64
import json
import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

import httpx
import pytest

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from mcp_server.config.settings import MCPServerSettings  # noqa: E402
from mcp_server.server import create_mcp_server  # noqa: E402
from mcp_server.services.github_service import (  # noqa: E402
    GitHubAPIError,
    GitHubService,
    validate_file_path,
    validate_repo_name,
)

EXPECTED_TOOLS = {
    "get_profile",
    "get_education",
    "get_skills",
    "get_projects",
    "get_experience",
    "get_achievements",
    "search_knowledge",
    "search_github_repositories",
    "get_github_repository",
    "get_github_readme",
    "get_github_profile",
    "get_github_file",
}


def _make_settings(github_username: str = "") -> MCPServerSettings:
    return MCPServerSettings(
        knowledge_dir=str(ROOT_DIR / "knowledge"),
        github_username=github_username,
        github_token="",
    )


def _extract_payload(call_result):
    """Extract structured JSON dict returned by FastMCP.call_tool."""
    if isinstance(call_result, tuple):
        if len(call_result) >= 2 and isinstance(call_result[1], dict):
            structured = call_result[1]
            if "result" in structured and isinstance(structured["result"], dict):
                return structured["result"]
            return structured
        items = call_result[0]
    else:
        items = call_result
    return json.loads(items[0].text)


def test_all_twelve_tools_and_eight_resources_registered() -> None:
    mcp = create_mcp_server(_make_settings())
    tools = asyncio.run(mcp.list_tools())
    resources = asyncio.run(mcp.list_resources())

    tool_names = {t.name for t in tools}
    resource_uris = {str(r.uri) for r in resources}

    assert tool_names == EXPECTED_TOOLS
    assert len(resource_uris) == 8
    assert "candidate://profile" in resource_uris
    assert "candidate://projects" in resource_uris


def test_candidate_tools_return_structured_data() -> None:
    mcp = create_mcp_server(_make_settings())

    profile = _extract_payload(asyncio.run(mcp.call_tool("get_profile", {})))
    assert profile["ok"] is True
    assert profile["data"]["name"] == "Prasanth S."

    education = _extract_payload(asyncio.run(mcp.call_tool("get_education", {})))
    assert education["ok"] is True
    assert education["data"]["education"][0]["cgpa"] == 8.34

    skills = _extract_payload(
        asyncio.run(mcp.call_tool("get_skills", {"category": "iot"}))
    )
    assert skills["ok"] is True
    assert skills["data"]["category"] == "hardware_and_iot"
    assert "LoRa" in skills["data"]["skills"]

    bad_skill = _extract_payload(
        asyncio.run(mcp.call_tool("get_skills", {"category": "quantum_magic"}))
    )
    assert bad_skill["ok"] is False

    projects = _extract_payload(
        asyncio.run(mcp.call_tool("get_projects", {"status": "in_development"}))
    )
    assert projects["ok"] is True
    assert projects["data"]["count"] >= 1
    assert all(p["status"] == "in_development" for p in projects["data"]["projects"])

    bad_status = _extract_payload(
        asyncio.run(mcp.call_tool("get_projects", {"status": "invalid_status"}))
    )
    assert bad_status["ok"] is False

    experience = _extract_payload(asyncio.run(mcp.call_tool("get_experience", {})))
    assert experience["ok"] is True
    assert len(experience["data"]["internships"]) == 1

    achievements = _extract_payload(asyncio.run(mcp.call_tool("get_achievements", {})))
    assert achievements["ok"] is True
    assert len(achievements["data"]["awards"]) == 3

    search = _extract_payload(
        asyncio.run(mcp.call_tool("search_knowledge", {"query": "FastAPI"}))
    )
    assert search["ok"] is True
    assert search["data"]["count"] >= 1

    empty_search = _extract_payload(
        asyncio.run(mcp.call_tool("search_knowledge", {"query": "   "}))
    )
    assert empty_search["ok"] is False


def test_github_tools_report_placeholder_username_honestly() -> None:
    mcp = create_mcp_server(_make_settings(github_username="<YOUR_GITHUB_USERNAME>"))
    res = _extract_payload(asyncio.run(mcp.call_tool("get_github_profile", {})))
    assert res["ok"] is False
    assert "not configured" in res["error"].lower()


def test_input_validation_blocks_path_traversal() -> None:
    assert validate_repo_name("mcp-server-for-github") == "mcp-server-for-github"
    assert validate_file_path("src/main.py") == "src/main.py"

    with pytest.raises(GitHubAPIError):
        validate_repo_name("../evil")
    with pytest.raises(GitHubAPIError):
        validate_repo_name("foo/bar")
    with pytest.raises(GitHubAPIError):
        validate_file_path("../../etc/passwd")
    with pytest.raises(GitHubAPIError):
        validate_file_path("a/../b.py")


def test_streamable_http_app_exposes_mcp_route() -> None:
    mcp = create_mcp_server(_make_settings())
    http_app = mcp.streamable_http_app()
    paths = {getattr(route, "path", "") for route in http_app.routes}
    assert "/mcp" in paths


def test_github_service_readme_decode_and_rate_limit() -> None:
    service = GitHubService(max_file_bytes=20)
    encoded = base64.b64encode(b"# Hello World\nThis is a longer README.").decode()

    fake_resp = httpx.Response(
        200,
        json={
            "path": "README.md",
            "size": 38,
            "encoding": "base64",
            "content": encoded,
            "html_url": "https://github.com/test/repo/blob/main/README.md",
        },
        request=httpx.Request("GET", "https://api.github.com/repos/test/repo/readme"),
    )

    with patch("httpx.AsyncClient.get", new_callable=AsyncMock, return_value=fake_resp):
        readme = asyncio.run(service.get_readme("test", "repo"))
        assert readme["truncated"] is True
        assert readme["content"] == "# Hello World\nThis i"

    rate_resp = httpx.Response(
        403,
        headers={"x-ratelimit-remaining": "0", "x-ratelimit-reset": "1799999999"},
        json={"message": "API rate limit exceeded"},
        request=httpx.Request("GET", "https://api.github.com/users/test"),
    )
    with patch("httpx.AsyncClient.get", new_callable=AsyncMock, return_value=rate_resp):
        with pytest.raises(GitHubAPIError) as exc_info:
            asyncio.run(service.get_profile("test"))
        assert exc_info.value.rate_limited is True
