"""Read-only GitHub REST API client with validation and rate-limit handling."""

from __future__ import annotations

import base64
import logging
import re
from typing import Any, Dict, Optional

import httpx

logger = logging.getLogger(__name__)

_SAFE_NAME_RE = re.compile(r"^[A-Za-z0-9._-]+$")


class GitHubAPIError(Exception):
    """Structured error raised for GitHub API failures or invalid requests."""

    def __init__(
        self,
        message: str,
        status_code: Optional[int] = None,
        rate_limited: bool = False,
        reset_at: Optional[str] = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.rate_limited = rate_limited
        self.reset_at = reset_at


def validate_repo_name(repo_name: str) -> str:
    """Validate a single GitHub repository name segment."""
    cleaned = repo_name.strip()
    if not cleaned or len(cleaned) > 100 or not _SAFE_NAME_RE.match(cleaned):
        raise GitHubAPIError(
            "Invalid repository name. Use only letters, numbers, '.', '_', or '-'."
        )
    return cleaned


def validate_file_path(file_path: str) -> str:
    """Validate a relative repository file path and reject traversal attempts."""
    cleaned = file_path.strip().lstrip("/").replace("\\", "/")
    if not cleaned or len(cleaned) > 512:
        raise GitHubAPIError("Invalid file path.")
    segments = cleaned.split("/")
    if any(seg in {"", ".", ".."} for seg in segments):
        raise GitHubAPIError("File path cannot contain empty, '.', or '..' segments.")
    return cleaned


class GitHubService:
    """Async read-only client for the public GitHub REST API."""

    def __init__(
        self,
        base_url: str = "https://api.github.com",
        token: str = "",
        timeout_seconds: float = 15.0,
        max_file_bytes: int = 65536,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.token = token.strip()
        self.timeout_seconds = timeout_seconds
        self.max_file_bytes = max_file_bytes

    def _headers(self) -> Dict[str, str]:
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "mcp-server-for-github/0.2.0",
        }
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers

    async def _get_json(
        self, path: str, params: Optional[Dict[str, Any]] = None
    ) -> Any:
        url = f"{self.base_url}{path}"
        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                response = await client.get(url, headers=self._headers(), params=params)
        except httpx.TimeoutException as exc:
            raise GitHubAPIError(
                "GitHub API request timed out. Please try again shortly."
            ) from exc
        except httpx.RequestError as exc:
            logger.warning("GitHub network error for %s: %s", path, exc)
            raise GitHubAPIError(
                "Unable to connect to the GitHub API right now."
            ) from exc

        if response.status_code == 404:
            raise GitHubAPIError(
                "Requested GitHub user, repository, or file was not found.",
                status_code=404,
            )

        if response.status_code == 403 or response.status_code == 429:
            remaining = response.headers.get("x-ratelimit-remaining")
            reset = response.headers.get("x-ratelimit-reset")
            if remaining == "0" or response.status_code == 429:
                raise GitHubAPIError(
                    "GitHub API rate limit exceeded. Wait for reset or configure a read-only GITHUB_TOKEN.",
                    status_code=response.status_code,
                    rate_limited=True,
                    reset_at=reset,
                )
            raise GitHubAPIError(
                "Access forbidden by GitHub API.", status_code=response.status_code
            )

        if response.status_code >= 400:
            raise GitHubAPIError(
                f"GitHub API returned HTTP {response.status_code}.",
                status_code=response.status_code,
            )

        try:
            return response.json()
        except ValueError as exc:
            raise GitHubAPIError("Invalid JSON response from GitHub API.") from exc

    async def get_profile(self, username: str) -> Dict[str, Any]:
        """Retrieve public GitHub profile information."""
        safe_user = validate_repo_name(username)
        data = await self._get_json(f"/users/{safe_user}")
        return {
            "username": data.get("login"),
            "name": data.get("name"),
            "bio": data.get("bio"),
            "company": data.get("company"),
            "location": data.get("location"),
            "blog": data.get("blog"),
            "public_repos": data.get("public_repos"),
            "followers": data.get("followers"),
            "following": data.get("following"),
            "avatar_url": data.get("avatar_url"),
            "profile_url": data.get("html_url"),
            "created_at": data.get("created_at"),
            "updated_at": data.get("updated_at"),
        }

    async def search_repositories(
        self, username: str, query: str = "", limit: int = 10
    ) -> Dict[str, Any]:
        """List/search public repositories for a GitHub user."""
        safe_user = validate_repo_name(username)
        bounded_limit = max(1, min(int(limit), 50))
        cleaned_query = query.strip().lower()

        if cleaned_query:
            search_q = f"{query.strip()} user:{safe_user}"
            payload = await self._get_json(
                "/search/repositories",
                params={"q": search_q, "per_page": bounded_limit, "sort": "updated"},
            )
            items = payload.get("items", [])
            total_count = payload.get("total_count", len(items))
        else:
            items = await self._get_json(
                f"/users/{safe_user}/repos",
                params={"per_page": bounded_limit, "sort": "updated", "type": "owner"},
            )
            total_count = len(items)

        repositories = [self._format_repo_summary(repo) for repo in items[:bounded_limit]]
        # Always pin the special GitHub profile repository (username/username) first
        repositories.sort(
            key=lambda repo: (
                0
                if str(repo.get("name", "")).lower() == safe_user.lower()
                else 1
            )
        )
        return {
            "username": safe_user,
            "query": query.strip() or None,
            "total_count": total_count,
            "repositories": repositories,
        }

    async def get_repository(self, username: str, repo_name: str) -> Dict[str, Any]:
        """Retrieve detailed metadata for a single public repository."""
        safe_user = validate_repo_name(username)
        safe_repo = validate_repo_name(repo_name)
        data = await self._get_json(f"/repos/{safe_user}/{safe_repo}")
        summary = self._format_repo_summary(data)
        summary.update(
            {
                "default_branch": data.get("default_branch"),
                "license": (data.get("license") or {}).get("spdx_id"),
                "open_issues_count": data.get("open_issues_count"),
                "forks_count": data.get("forks_count"),
                "watchers_count": data.get("watchers_count"),
                "size_kb": data.get("size"),
                "created_at": data.get("created_at"),
                "pushed_at": data.get("pushed_at"),
                "archived": data.get("archived"),
            }
        )
        return summary

    async def get_readme(self, username: str, repo_name: str) -> Dict[str, Any]:
        """Retrieve decoded README content for a public repository."""
        safe_user = validate_repo_name(username)
        safe_repo = validate_repo_name(repo_name)
        data = await self._get_json(f"/repos/{safe_user}/{safe_repo}/readme")
        return self._decode_file_payload(data, safe_repo, data.get("path", "README.md"))

    async def get_file(
        self, username: str, repo_name: str, file_path: str
    ) -> Dict[str, Any]:
        """Retrieve read-only contents of a selected file from a public repository."""
        safe_user = validate_repo_name(username)
        safe_repo = validate_repo_name(repo_name)
        safe_path = validate_file_path(file_path)
        data = await self._get_json(
            f"/repos/{safe_user}/{safe_repo}/contents/{safe_path}"
        )
        if isinstance(data, list):
            return {
                "repo": safe_repo,
                "path": safe_path,
                "type": "directory",
                "entries": [
                    {
                        "name": entry.get("name"),
                        "path": entry.get("path"),
                        "type": entry.get("type"),
                        "size": entry.get("size"),
                    }
                    for entry in data
                ],
            }
        return self._decode_file_payload(data, safe_repo, safe_path)

    def _decode_file_payload(
        self, data: Dict[str, Any], repo_name: str, path: str
    ) -> Dict[str, Any]:
        size = int(data.get("size") or 0)
        encoding = data.get("encoding")
        raw_content = data.get("content", "")
        truncated = False
        decoded = ""

        if encoding == "base64" and isinstance(raw_content, str):
            raw_bytes = base64.b64decode(raw_content, validate=False)
            if len(raw_bytes) > self.max_file_bytes:
                raw_bytes = raw_bytes[: self.max_file_bytes]
                truncated = True
            decoded = raw_bytes.decode("utf-8", errors="replace")
        elif size > self.max_file_bytes:
            truncated = True
            decoded = ""

        return {
            "repo": repo_name,
            "path": path,
            "type": data.get("type", "file"),
            "size_bytes": size,
            "sha": data.get("sha"),
            "html_url": data.get("html_url"),
            "truncated": truncated,
            "content": decoded,
        }

    @staticmethod
    def _format_repo_summary(repo: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "name": repo.get("name"),
            "full_name": repo.get("full_name"),
            "description": repo.get("description"),
            "language": repo.get("language"),
            "topics": repo.get("topics", []),
            "stargazers_count": repo.get("stargazers_count", 0),
            "forks_count": repo.get("forks_count", 0),
            "html_url": repo.get("html_url"),
            "homepage": repo.get("homepage"),
            "updated_at": repo.get("updated_at"),
            "fork": repo.get("fork", False),
        }
