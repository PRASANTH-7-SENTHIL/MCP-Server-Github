"""Tests for Phase 3 FastAPI chatbot endpoint, Gemini schema converter, and MCP client."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.ai.gemini_provider import _clean_schema_for_gemini  # noqa: E402
from app.main import app  # noqa: E402
from app.services.mcp_client import MCPClientService  # noqa: E402

client = TestClient(app)


def test_clean_schema_for_gemini_handles_nullable_anyof() -> None:
    mcp_schema = {
        "type": "object",
        "title": "get_skillsArguments",
        "additionalProperties": False,
        "properties": {
            "category": {
                "anyOf": [{"type": "string"}, {"type": "null"}],
                "default": None,
                "description": "Optional skill category",
            }
        },
    }
    cleaned = _clean_schema_for_gemini(mcp_schema)
    assert cleaned["type"] == "object"
    assert "title" not in cleaned
    assert "additionalProperties" not in cleaned
    assert cleaned["properties"]["category"] == {
        "type": "string",
        "description": "Optional skill category",
    }


def test_chat_rejects_empty_message() -> None:
    response = client.post("/api/chat", json={"message": ""})
    assert response.status_code == 422


def test_chat_executes_gemini_function_call_via_real_mcp_server() -> None:
    """Verify full loop: /api/chat -> Gemini functionCall -> real MCP STDIO -> Gemini final answer."""
    first_gemini_reply = {
        "candidates": [
            {
                "content": {
                    "role": "model",
                    "parts": [{"functionCall": {"name": "get_profile", "args": {}}}],
                }
            }
        ]
    }
    second_gemini_reply = {
        "candidates": [
            {
                "content": {
                    "role": "model",
                    "parts": [
                        {
                            "text": (
                                "**Prasanth S.** is a final-year B.E. Electrical and "
                                "Electronics Engineering student at Mahendra Engineering College."
                            )
                        }
                    ],
                }
            }
        ]
    }

    with (
        patch(
            "app.api.chat._get_mcp_client",
            return_value=MCPClientService(
                server_url="http://127.0.0.1:8001/mcp", transport_mode="stdio"
            ),
        ),
        patch(
            "app.ai.gemini_provider.GeminiProvider._call_gemini",
            new_callable=AsyncMock,
            side_effect=[first_gemini_reply, second_gemini_reply],
        ),
    ):
        response = client.post(
            "/api/chat",
            json={
                "message": "Tell me about Prasanth",
                "model": "gemini-2.5-flash",
                "history": [],
            },
        )

    assert response.status_code == 200
    data = response.json()
    assert "Prasanth S." in data["reply"]
    assert data["tools_used"] == ["get_profile"]
    assert any(s["label"] == "knowledge/profile.json" for s in data["sources"])
    assert data["model"] == "gemini-2.5-flash"


def test_mcp_tools_endpoint_lists_live_tools() -> None:
    with patch(
        "app.api.chat._get_mcp_client",
        return_value=MCPClientService(
            server_url="http://127.0.0.1:8001/mcp", transport_mode="stdio"
        ),
    ):
        response = client.get("/api/mcp/tools")

    assert response.status_code == 200
    data = response.json()
    assert data["connected"] is True
    assert data["transport"] == "stdio"
    assert data["count"] == 12
