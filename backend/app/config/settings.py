"""Typed environment configuration using Pydantic Settings."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file."""

    model_config = SettingsConfigDict(
        env_file=str(ROOT_DIR / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_env: str = Field(default="development", alias="APP_ENV")
    environment: str = Field(default="", alias="ENVIRONMENT")
    app_name: str = Field(default="MCP Server for GitHub", alias="APP_NAME")
    app_version: str = Field(default="0.3.0", alias="APP_VERSION")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    backend_host: str = Field(default="0.0.0.0", alias="BACKEND_HOST")
    backend_port: int = Field(default=8000, alias="BACKEND_PORT")
    port: int = Field(default=0, alias="PORT")

    frontend_url: str = Field(default="", alias="FRONTEND_URL")
    allowed_origins: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="ALLOWED_ORIGINS",
    )

    # AI Provider (backend only)
    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-3.5-flash-lite", alias="GEMINI_MODEL")

    # GitHub public read-only configuration
    github_username: str = Field(default="", alias="GITHUB_USERNAME")
    github_token: str = Field(default="", alias="GITHUB_TOKEN")
    github_api_base_url: str = Field(
        default="https://api.github.com", alias="GITHUB_API_BASE_URL"
    )

    # Centralized MCP server & knowledge base paths
    mount_mcp_in_app: bool = Field(default=True, alias="MOUNT_MCP_IN_APP")
    mcp_server_url: str = Field(
        default="http://127.0.0.1:8001/mcp", alias="MCP_SERVER_URL"
    )
    mcp_transport_mode: str = Field(
        default="auto", alias="MCP_TRANSPORT_MODE"
    )
    knowledge_dir: str = Field(
        default=str(ROOT_DIR / "knowledge"), alias="KNOWLEDGE_DIR"
    )

    # Security limits
    rate_limit_per_minute: int = Field(default=30, alias="RATE_LIMIT_PER_MINUTE")
    max_request_size_bytes: int = Field(default=32768, alias="MAX_REQUEST_SIZE_BYTES")

    @property
    def active_env(self) -> str:
        """Return effective environment name (prefers ENVIRONMENT over APP_ENV)."""
        return (self.environment or self.app_env or "development").strip().lower()

    @property
    def is_production(self) -> bool:
        return self.active_env == "production"

    @property
    def effective_mcp_server_url(self) -> str:
        """Use the in-process mounted /mcp endpoint when running on Render ($PORT)."""
        if self.mount_mcp_in_app and self.port > 0:
            return f"http://127.0.0.1:{self.port}/mcp"
        return self.mcp_server_url

    @property
    def cors_origins(self) -> List[str]:
        """Parse allowed CORS origins securely (never wildcard; no localhost in prod)."""
        raw_origins: List[str] = []
        if self.frontend_url.strip():
            raw_origins.append(self.frontend_url.strip().rstrip("/"))
        raw_origins.extend(
            origin.strip().rstrip("/")
            for origin in self.allowed_origins.split(",")
            if origin.strip()
        )

        cleaned: List[str] = []
        for origin in raw_origins:
            if origin == "*":
                continue
            if self.is_production and (
                "localhost" in origin or "127.0.0.1" in origin
            ):
                continue
            if origin not in cleaned:
                cleaned.append(origin)
        return cleaned

    @property
    def resolved_knowledge_dir(self) -> Path:
        """Return the resolved Path to the centralized knowledge directory."""
        path = Path(self.knowledge_dir)
        if not path.is_absolute():
            return (ROOT_DIR / "backend" / path).resolve()
        return path.resolve()


@lru_cache
def get_settings() -> Settings:
    """Return cached Settings instance."""
    return Settings()
