"""Read-only GitHub API proxy endpoints powered strictly by the centralized MCP server."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, HTTPException, Query

from app.config.settings import get_settings
from app.services.mcp_client import MCPClientError, MCPClientService

router = APIRouter(prefix="/github", tags=["github"])


def _get_mcp_client() -> MCPClientService:
    settings = get_settings()
    return MCPClientService(
        server_url=settings.effective_mcp_server_url,
        transport_mode=settings.mcp_transport_mode,
    )


async def _invoke_github_tool(tool_name: str, args: Dict[str, Any]) -> Dict[str, Any]:
    client = _get_mcp_client()
    try:
        async with client.session() as (session, transport):
            raw = await session.call_tool(tool_name, args)
            parsed = client.parse_tool_result(raw)
    except MCPClientError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    if not parsed.get("ok"):
        status = int(parsed.get("status_code") or 502)
        if status == 403 or parsed.get("rate_limited"):
            status = 429
        elif status == 404:
            status = 404
        else:
            status = 502
        raise HTTPException(
            status_code=status,
            detail=str(parsed.get("error") or f"GitHub tool '{tool_name}' failed."),
        )

    return {
        "source": "mcp",
        "transport": transport,
        "tool": tool_name,
        "data": parsed.get("data"),
    }


@router.get("/profile", summary="Get public GitHub profile via MCP")
async def get_github_profile() -> Dict[str, Any]:
    return await _invoke_github_tool("get_github_profile", {})


@router.get("/repos", summary="Search or list public GitHub repositories via MCP")
async def list_github_repositories(
    query: str = Query(default="", max_length=150),
    limit: int = Query(default=24, ge=1, le=50),
) -> Dict[str, Any]:
    return await _invoke_github_tool(
        "search_github_repositories",
        {"query": query, "limit": limit},
    )


@router.get("/repos/{repo_name}/readme", summary="Get repository README via MCP")
async def get_github_repo_readme(repo_name: str) -> Dict[str, Any]:
    return await _invoke_github_tool("get_github_readme", {"repo_name": repo_name})
