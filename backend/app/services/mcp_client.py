"""MCP Client service connecting the FastAPI backend to the centralized MCP server.

Uses the official Python MCP SDK over Streamable HTTP (default) with optional
STDIO fallback for local single-terminal development.
"""

from __future__ import annotations

import json
import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, AsyncGenerator, Dict, List

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp.client.streamable_http import streamablehttp_client

logger = logging.getLogger(__name__)

ROOT_DIR = Path(__file__).resolve().parents[3]
MCP_SERVER_SCRIPT = ROOT_DIR / "mcp_server" / "server.py"


class MCPClientError(Exception):
    """Raised when communicating with the centralized MCP server fails."""


class MCPClientService:
    """Client wrapper for discovering and invoking tools on the centralized MCP server."""

    def __init__(
        self,
        server_url: str,
        transport_mode: str = "auto",
    ) -> None:
        self.server_url = server_url
        self.transport_mode = transport_mode.lower().strip() or "auto"

    @asynccontextmanager
    async def _http_session(self) -> AsyncGenerator[ClientSession, None]:
        async with streamablehttp_client(self.server_url) as (read, write, _):
            async with ClientSession(read, write) as session:
                await session.initialize()
                yield session

    @asynccontextmanager
    async def _stdio_session(self) -> AsyncGenerator[ClientSession, None]:
        params = StdioServerParameters(
            command=sys.executable,
            args=[str(MCP_SERVER_SCRIPT), "--transport", "stdio"],
            cwd=str(ROOT_DIR),
        )
        async with stdio_client(params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                yield session

    @asynccontextmanager
    async def session(self) -> AsyncGenerator[tuple[ClientSession, str], None]:
        """Open an initialized MCP ClientSession and yield (session, transport_used).

        Only catches transport/initialization errors; exceptions raised by the
        caller inside the `async with` block always propagate untouched.
        """
        if self.transport_mode == "stdio":
            async with self._stdio_session() as s:
                yield s, "stdio"
            return

        if self.transport_mode == "http":
            connected = False
            try:
                async with self._http_session() as s:
                    connected = True
                    yield s, "streamable-http"
            except Exception as exc:
                if connected:
                    raise
                raise MCPClientError(
                    f"Unable to reach remote MCP server at {self.server_url}."
                ) from exc
            return

        # "auto" mode: prefer Streamable HTTP, fall back to local STDIO only if connect fails
        connected = False
        try:
            async with self._http_session() as s:
                connected = True
                yield s, "streamable-http"
            return
        except Exception as exc:
            if connected:
                raise
            logger.info(
                "Streamable HTTP MCP server unavailable at %s (%s); falling back to local STDIO transport.",
                self.server_url,
                type(exc).__name__,
            )

        connected_stdio = False
        try:
            async with self._stdio_session() as s:
                connected_stdio = True
                yield s, "stdio"
        except Exception as exc:
            if connected_stdio:
                raise
            raise MCPClientError(
                "Unable to connect to the centralized MCP server over HTTP or STDIO."
            ) from exc

    async def list_tools(self) -> Dict[str, Any]:
        """Discover all available tools from the centralized MCP server."""
        async with self.session() as (session, transport):
            result = await session.list_tools()
            tools: List[Dict[str, Any]] = []
            for tool in result.tools:
                tools.append(
                    {
                        "name": tool.name,
                        "description": tool.description or "",
                        "inputSchema": tool.inputSchema or {"type": "object", "properties": {}},
                    }
                )
            return {"transport": transport, "tools": tools}

    async def check_connectivity(self) -> Dict[str, Any]:
        """Verify live MCP server connectivity and tool discovery count."""
        try:
            info = await self.list_tools()
            return {
                "connected": True,
                "transport": info["transport"],
                "tool_count": len(info["tools"]),
            }
        except MCPClientError as exc:
            return {
                "connected": False,
                "transport": None,
                "tool_count": 0,
                "error": str(exc),
            }

    @staticmethod
    def parse_tool_result(call_result: Any) -> Dict[str, Any]:
        """Convert an MCP CallToolResult into a JSON-serializable dict."""
        if getattr(call_result, "structuredContent", None):
            sc = call_result.structuredContent
            if isinstance(sc, dict) and "result" in sc and isinstance(sc["result"], dict):
                return sc["result"]
            if isinstance(sc, dict):
                return sc

        content_items = getattr(call_result, "content", []) or []
        for item in content_items:
            text = getattr(item, "text", None)
            if isinstance(text, str):
                try:
                    parsed = json.loads(text)
                    if isinstance(parsed, dict):
                        return parsed
                    return {"ok": True, "data": parsed}
                except json.JSONDecodeError:
                    return {"ok": True, "text": text}

        return {"ok": not bool(getattr(call_result, "isError", False)), "data": None}
