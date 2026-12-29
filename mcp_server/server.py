"""Centralized MCP Server for GitHub.

Supports two transports powered by the same tools and knowledge base:
- Streamable HTTP (remote access at /mcp)
- STDIO (local development and STDIO-based MCP clients)
"""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

# Allow running directly as `python mcp_server/server.py`
_ROOT = Path(__file__).resolve().parents[1]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from mcp.server.fastmcp import FastMCP
from mcp.server.transport_security import TransportSecuritySettings

from mcp_server.config.settings import MCPServerSettings, get_mcp_settings
from mcp_server.resources.candidate_resources import register_candidate_resources
from mcp_server.services.github_service import GitHubService
from mcp_server.services.knowledge_service import KnowledgeService
from mcp_server.tools.candidate_tools import register_candidate_tools
from mcp_server.tools.github_tools import register_github_tools

logger = logging.getLogger(__name__)


def create_mcp_server(
    settings: MCPServerSettings | None = None,
    streamable_http_path: str = "/mcp",
) -> FastMCP:
    """Create and configure the centralized FastMCP server instance."""
    cfg = settings or get_mcp_settings()

    transport_security: TransportSecuritySettings | None = None
    if cfg.mcp_disable_dns_rebinding_protection:
        transport_security = TransportSecuritySettings(
            enable_dns_rebinding_protection=False
        )
    elif cfg.parsed_allowed_hosts:
        transport_security = TransportSecuritySettings(
            enable_dns_rebinding_protection=True,
            allowed_hosts=cfg.parsed_allowed_hosts,
        )

    mcp = FastMCP(
        name=cfg.mcp_server_name,
        host=cfg.mcp_server_host,
        port=cfg.mcp_server_port,
        streamable_http_path=streamable_http_path,
        stateless_http=True,
        json_response=True,
        transport_security=transport_security,
    )

    knowledge = KnowledgeService(cfg.resolved_knowledge_dir)
    github = GitHubService(
        base_url=cfg.github_api_base_url,
        token=cfg.github_token,
        timeout_seconds=cfg.github_timeout_seconds,
        max_file_bytes=cfg.github_max_file_bytes,
    )

    register_candidate_tools(mcp, knowledge)
    register_github_tools(mcp, cfg, knowledge, github)
    register_candidate_resources(mcp, knowledge)

    return mcp


def main() -> None:
    """CLI entry point for launching the MCP server."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        stream=sys.stderr,  # Keep stdout clean for STDIO transport
    )

    cfg = get_mcp_settings()
    parser = argparse.ArgumentParser(description="Run the MCP Server for GitHub")
    parser.add_argument(
        "--transport",
        choices=["stdio", "streamable-http"],
        default=cfg.mcp_server_transport,
        help="Transport protocol to use (default from MCP_SERVER_TRANSPORT).",
    )
    parser.add_argument("--host", default=cfg.mcp_server_host)
    parser.add_argument("--port", type=int, default=cfg.mcp_server_port)
    args = parser.parse_args()

    runtime_cfg = cfg.model_copy(
        update={
            "mcp_server_transport": args.transport,
            "mcp_server_host": args.host,
            "mcp_server_port": args.port,
        }
    )

    server = create_mcp_server(runtime_cfg)

    if args.transport == "stdio":
        logger.info("Starting %s on STDIO transport", runtime_cfg.mcp_server_name)
        server.run(transport="stdio")
    else:
        logger.info(
            "Starting %s on Streamable HTTP at http://%s:%d/mcp",
            runtime_cfg.mcp_server_name,
            args.host,
            args.port,
        )
        server.run(transport="streamable-http")


if __name__ == "__main__":
    main()
