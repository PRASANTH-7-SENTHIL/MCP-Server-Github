"""Centralized file-based candidate knowledge base loader and search service."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Tuple

logger = logging.getLogger(__name__)

KNOWLEDGE_FILES: Dict[str, str] = {
    "profile": "profile.json",
    "education": "education.json",
    "skills": "skills.json",
    "projects": "projects.json",
    "experience": "experience.json",
    "achievements": "achievements.json",
    "certifications": "certifications.json",
    "github": "github.json",
}


class KnowledgeBaseError(Exception):
    """Raised when a knowledge base file cannot be loaded or parsed."""


class KnowledgeService:
    """Reads and searches JSON files from the centralized knowledge directory."""

    def __init__(self, knowledge_dir: Path) -> None:
        self.knowledge_dir = knowledge_dir.resolve()
        self._cache: Dict[str, Tuple[float, Dict[str, Any]]] = {}

    def _resolve_file(self, section: str) -> Path:
        filename = KNOWLEDGE_FILES.get(section)
        if not filename:
            raise KnowledgeBaseError(f"Unknown knowledge section: {section}")
        path = (self.knowledge_dir / filename).resolve()
        if not path.is_file():
            raise KnowledgeBaseError(
                f"Knowledge file not found for section '{section}': {filename}"
            )
        # Prevent path escape outside knowledge_dir
        if self.knowledge_dir not in path.parents:
            raise KnowledgeBaseError(f"Invalid knowledge file path for '{section}'.")
        return path

    def load_section(self, section: str) -> Dict[str, Any]:
        """Load a knowledge section with automatic mtime-based cache invalidation."""
        path = self._resolve_file(section)
        mtime = path.stat().st_mtime
        cached = self._cache.get(section)
        if cached and cached[0] == mtime:
            return cached[1]

        try:
            raw = path.read_text(encoding="utf-8")
            data = json.loads(raw)
        except (OSError, json.JSONDecodeError) as exc:
            logger.error("Failed to load knowledge file %s: %s", path.name, exc)
            raise KnowledgeBaseError(
                f"Unable to read or parse '{path.name}'."
            ) from exc

        if not isinstance(data, dict):
            raise KnowledgeBaseError(
                f"Knowledge file '{path.name}' must contain a top-level JSON object."
            )

        self._cache[section] = (mtime, data)
        return data

    def list_available_sections(self) -> List[str]:
        """Return knowledge sections whose backing JSON files currently exist."""
        available: List[str] = []
        for section, filename in KNOWLEDGE_FILES.items():
            if (self.knowledge_dir / filename).is_file():
                available.append(section)
        return available

    def get_configured_github_username(self, env_username: str) -> str:
        """Prefer environment GITHUB_USERNAME; fall back to knowledge/github.json."""
        if env_username and env_username.strip():
            return env_username.strip()
        try:
            github_data = self.load_section("github")
            val = str(github_data.get("username", "")).strip()
            return val
        except KnowledgeBaseError:
            return ""

    def search(self, query: str, max_results: int = 15) -> List[Dict[str, Any]]:
        """Perform case-insensitive keyword search across all knowledge JSON files."""
        cleaned = query.strip()
        if not cleaned:
            return []

        terms = [t.lower() for t in cleaned.split() if t.strip()]
        matches: List[Dict[str, Any]] = []

        for section in KNOWLEDGE_FILES:
            try:
                data = self.load_section(section)
            except KnowledgeBaseError:
                continue

            self._collect_matches(section, data, "", terms, matches)

        # Rank by match score descending, then limit
        matches.sort(key=lambda item: item["score"], reverse=True)
        return matches[:max_results]

    def _collect_matches(
        self,
        section: str,
        node: Any,
        path: str,
        terms: List[str],
        results: List[Dict[str, Any]],
    ) -> None:
        if isinstance(node, dict):
            for key, value in node.items():
                child_path = f"{path}.{key}" if path else key
                if isinstance(value, str):
                    self._score_text(section, child_path, value, terms, results)
                elif isinstance(value, list) and all(isinstance(i, str) for i in value):
                    joined = ", ".join(value)
                    self._score_text(section, child_path, joined, terms, results)
                else:
                    self._collect_matches(section, value, child_path, terms, results)
        elif isinstance(node, list):
            for idx, item in enumerate(node):
                child_path = f"{path}[{idx}]"
                if isinstance(item, str):
                    self._score_text(section, child_path, item, terms, results)
                else:
                    self._collect_matches(section, item, child_path, terms, results)

    @staticmethod
    def _score_text(
        section: str,
        field_path: str,
        text: str,
        terms: List[str],
        results: List[Dict[str, Any]],
    ) -> None:
        haystack = f"{section} {field_path} {text}".lower()
        hits = sum(1 for term in terms if term in haystack)
        if hits > 0:
            results.append(
                {
                    "section": section,
                    "source": f"knowledge/{KNOWLEDGE_FILES[section]}",
                    "field": field_path,
                    "excerpt": text[:400],
                    "score": hits,
                }
            )
