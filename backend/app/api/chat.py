"""Chat and MCP discovery API endpoints."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.ai.base import AIProviderError
from app.ai.gemini_provider import GeminiProvider
from app.config.settings import get_settings
from app.services.mcp_client import MCPClientError, MCPClientService

router = APIRouter(tags=["chat", "mcp"])

ALLOWED_MODELS = {
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-2.5-pro",
}


class HistoryTurn(BaseModel):
    """Single prior conversation turn."""

    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=8000)


class ChatRequest(BaseModel):
    """Validated recruiter chat request."""

    message: str = Field(..., min_length=1, max_length=2000)
    model: Optional[str] = Field(default=None, max_length=64)
    history: List[HistoryTurn] = Field(default_factory=list, max_length=20)


class ChatResponseSource(BaseModel):
    """Source badge returned alongside an assistant reply."""

    label: str
    type: str
    url: Optional[str] = None


class ChatResponse(BaseModel):
    """Structured AI recruiter assistant response."""

    reply: str
    model: str
    tools_used: List[str]
    sources: List[ChatResponseSource]


def _get_mcp_client() -> MCPClientService:
    settings = get_settings()
    return MCPClientService(
        server_url=settings.effective_mcp_server_url,
        transport_mode=settings.mcp_transport_mode,
    )


@router.post("/chat", response_model=ChatResponse, summary="Ask the AI Recruiter Assistant")
async def chat_endpoint(payload: ChatRequest) -> ChatResponse:
    """Send a recruiter question to Gemini backed by the centralized MCP server."""
    settings = get_settings()
    chosen_model = (payload.model or settings.gemini_model).strip()
    if chosen_model not in ALLOWED_MODELS:
        chosen_model = settings.gemini_model

    provider = GeminiProvider(
        api_key=settings.gemini_api_key,
        default_model=settings.gemini_model,
        mcp_client=_get_mcp_client(),
    )

    try:
        result = await provider.generate_chat_response(
            message=payload.message,
            history=[h.model_dump() for h in payload.history],
            model=chosen_model,
        )
    except AIProviderError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    return ChatResponse(
        reply=result.reply,
        model=result.model,
        tools_used=result.tools_used,
        sources=[ChatResponseSource(**s.to_dict()) for s in result.sources],
    )


@router.get("/mcp/tools", summary="List tools discovered from the centralized MCP server")
async def list_mcp_tools() -> Dict[str, Any]:
    """Query the centralized MCP server dynamically for its registered tools."""
    client = _get_mcp_client()
    try:
        info = await client.list_tools()
        return {
            "connected": True,
            "transport": info["transport"],
            "count": len(info["tools"]),
            "tools": info["tools"],
        }
    except MCPClientError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
