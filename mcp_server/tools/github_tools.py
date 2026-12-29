"""Read-only GitHub REST API MCP tools."""

from __future__ import annotations

from typing import Any, Dict

from mcp.server.fastmcp import FastMCP

from mcp_server.config.settings import MCPServerSettings
from mcp_server.services.github_service import GitHubAPIError, GitHubService
from mcp_server.services.knowledge_service import KnowledgeService


def _gh_ok(data: Any) -> Dict[str, Any]:
    return {"ok": True, "source": "github_api", "data": data}


def _gh_err(
    message: str,
    status_code: int | None = None,
    rate_limited: bool = False,
    reset_at: str | None = None,
) -> Dict[str, Any]:
    payload: Dict[str, Any] = {
        "ok": False,
        "source": "github_api",
        "error": message,
    }
    if status_code is not None:
        payload["status_code"] = status_code
    if rate_limited:
        payload["rate_limited"] = True
        if reset_at:
            payload["reset_at"] = reset_at
    return payload


def _resolve_username(
    settings: MCPServerSettings, knowledge: KnowledgeService
) -> tuple[str | None, Dict[str, Any] | None]:
    username = knowledge.get_configured_github_username(settings.github_username)
    if settings.is_placeholder_username(username):
        return None, _gh_err(
            "GitHub username is not configured yet. Set GITHUB_USERNAME in .env "
            "or replace '<YOUR_GITHUB_USERNAME>' in knowledge/github.json."
        )
    return username, None


def register_github_tools(
    mcp: FastMCP,
    settings: MCPServerSettings,
    knowledge: KnowledgeService,
    github: GitHubService,
) -> None:
    """Register all 5 read-only GitHub MCP tools on the FastMCP server."""

    @mcp.tool(
        name="get_github_profile",
        description=(
            "Retrieve public GitHub profile information (bio, public repository count, "
            "followers, profile URL) for the configured candidate GitHub account."
        ),
    )
    async def get_github_profile() -> Dict[str, Any]:
        username, err = _resolve_username(settings, knowledge)
        if err or not username:
            return err or _gh_err("GitHub username unavailable.")
        try:
            data = await github.get_profile(username)
            return _gh_ok(data)
        except GitHubAPIError as exc:
            return _gh_err(exc.message, exc.status_code, exc.rate_limited, exc.reset_at)

    @mcp.tool(
        name="search_github_repositories",
        description=(
            "List or search public GitHub repositories for the configured candidate account. "
            "Leave query empty to list the most recently updated repositories."
        ),
    )
    async def search_github_repositories(
        query: str = "", limit: int = 10
    ) -> Dict[str, Any]:
        username, err = _resolve_username(settings, knowledge)
        if err or not username:
            return err or _gh_err("GitHub username unavailable.")
        if len(query) > 150:
            return _gh_err("Search query must be 150 characters or fewer.")
        try:
            data = await github.search_repositories(username, query=query, limit=limit)
            return _gh_ok(data)
        except GitHubAPIError as exc:
            return _gh_err(exc.message, exc.status_code, exc.rate_limited, exc.reset_at)

    @mcp.tool(
        name="get_github_repository",
        description=(
            "Retrieve detailed metadata for a specific public GitHub repository "
            "owned by the configured candidate account."
        ),
    )
    async def get_github_repository(repo_name: str) -> Dict[str, Any]:
        username, err = _resolve_username(settings, knowledge)
        if err or not username:
            return err or _gh_err("GitHub username unavailable.")
        try:
            data = await github.get_repository(username, repo_name)
            return _gh_ok(data)
        except GitHubAPIError as exc:
            return _gh_err(exc.message, exc.status_code, exc.rate_limited, exc.reset_at)

    @mcp.tool(
        name="get_github_readme",
        description=(
            "Retrieve the README markdown content from a public GitHub repository "
            "owned by the configured candidate account."
        ),
    )
    async def get_github_readme(repo_name: str) -> Dict[str, Any]:
        username, err = _resolve_username(settings, knowledge)
        if err or not username:
            return err or _gh_err("GitHub username unavailable.")
        try:
            data = await github.get_readme(username, repo_name)
            return _gh_ok(data)
        except GitHubAPIError as exc:
            return _gh_err(exc.message, exc.status_code, exc.rate_limited, exc.reset_at)

    @mcp.tool(
        name="get_github_file",
        description=(
            "Retrieve read-only contents of a selected file (or directory listing) "
            "from a public GitHub repository owned by the configured candidate account. "
            "Large files are truncated safely."
        ),
    )
    async def get_github_file(repo_name: str, file_path: str) -> Dict[str, Any]:
        username, err = _resolve_username(settings, knowledge)
        if err or not username:
            return err or _gh_err("GitHub username unavailable.")
        try:
            data = await github.get_file(username, repo_name, file_path)
            return _gh_ok(data)
        except GitHubAPIError as exc:
            return _gh_err(exc.message, exc.status_code, exc.rate_limited, exc.reset_at)
