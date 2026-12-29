"""Configuration for the centralized MCP server."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_DIR = Path(__file__).resolve().parents[2]


class MCPServerSettings(BaseSettings):
    """Typed environment settings for the MCP server."""

    model_config = SettingsConfigDict(
        env_file=str(ROOT_DIR / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    mcp_server_name: str = Field(
        default="mcp-server-for-github", alias="MCP_SERVER_NAME"
    )
    mcp_server_host: str = Field(default="0.0.0.0", alias="MCP_SERVER_HOST")
    mcp_server_port: int = Field(default=8001, alias="MCP_SERVER_PORT")
    mcp_server_transport: Literal["stdio", "streamable-http"] = Field(
        default="streamable-http", alias="MCP_SERVER_TRANSPORT"
    )
    knowledge_dir: str = Field(
        default=str(ROOT_DIR / "knowledge"), alias="KNOWLEDGE_DIR"
    )
    github_username: str = Field(default="", alias="GITHUB_USERNAME")
    github_token: str = Field(default="", alias="GITHUB_TOKEN")
    github_api_base_url: str = Field(
        default="https://api.github.com", alias="GITHUB_API_BASE_URL"
    )
    github_timeout_seconds: float = Field(default=15.0, alias="GITHUB_TIMEOUT_SECONDS")
    github_max_file_bytes: int = Field(default=65536, alias="GITHUB_MAX_FILE_BYTES")
    mcp_disable_dns_rebinding_protection: bool = Field(
        default=False, alias="MCP_DISABLE_DNS_REBINDING_PROTECTION"
    )
    mcp_allowed_hosts: str = Field(default="", alias="MCP_ALLOWED_HOSTS")

    @property
    def parsed_allowed_hosts(self) -> list[str]:
        """Parse comma-separated allowed Host headers for Streamable HTTP."""
        return [h.strip() for h in self.mcp_allowed_hosts.split(",") if h.strip()]

    @property
    def resolved_knowledge_dir(self) -> Path:
        """Resolve KNOWLEDGE_DIR whether absolute or relative."""
        path = Path(self.knowledge_dir)
        if not path.is_absolute():
            # Allow relative to mcp_server/ or repo root
            candidate_mcp = (ROOT_DIR / "mcp_server" / path).resolve()
            if candidate_mcp.is_dir():
                return candidate_mcp
            return (ROOT_DIR / path).resolve()
        return path.resolve()

    def is_placeholder_username(self, username: str) -> bool:
        """Check whether a GitHub username is empty or an unconfigured placeholder."""
        cleaned = username.strip()
        if not cleaned:
            return True
        lower = cleaned.lower()
        return (
            cleaned.startswith("<")
            or lower in {"your_github_username_here", "your-github-username", "placeholder"}
        )


@lru_cache
def get_mcp_settings() -> MCPServerSettings:
    """Return cached MCPServerSettings instance."""
    return MCPServerSettings()
