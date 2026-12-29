"""MCP resources exposing candidate knowledge JSON documents."""

from __future__ import annotations

import json

from mcp.server.fastmcp import FastMCP

from mcp_server.services.knowledge_service import (
    KNOWLEDGE_FILES,
    KnowledgeBaseError,
    KnowledgeService,
)


def register_candidate_resources(mcp: FastMCP, knowledge: KnowledgeService) -> None:
    """Register read-only MCP resources for each knowledge base section."""

    def _read_resource(section: str) -> str:
        try:
            data = knowledge.load_section(section)
            return json.dumps(data, indent=2, ensure_ascii=False)
        except KnowledgeBaseError as exc:
            return json.dumps({"ok": False, "error": str(exc)}, indent=2)

    for section_name, filename in KNOWLEDGE_FILES.items():
        uri = f"candidate://{section_name}"

        def _make_handler(sec: str):
            def _handler() -> str:
                return _read_resource(sec)

            return _handler

        mcp.resource(
            uri,
            name=f"candidate_{section_name}",
            description=f"Structured JSON knowledge file: knowledge/{filename}",
            mime_type="application/json",
        )(_make_handler(section_name))
