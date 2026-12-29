"""Abstract AI provider interface so additional LLM providers can be added cleanly."""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List


@dataclass
class ChatSourceRef:
    """Reference to a verified source used while generating an answer."""

    label: str
    type: str  # "knowledge" | "github" | "mcp"
    url: str | None = None

    def to_dict(self) -> Dict[str, Any]:
        payload: Dict[str, Any] = {"label": self.label, "type": self.type}
        if self.url:
            payload["url"] = self.url
        return payload


@dataclass
class ChatTurnResult:
    """Structured result returned by an AI provider."""

    reply: str
    model: str
    tools_used: List[str] = field(default_factory=list)
    sources: List[ChatSourceRef] = field(default_factory=list)


class AIProviderError(Exception):
    """Raised when an AI provider fails or is misconfigured."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class AIProvider(ABC):
    """Modular provider contract for recruiter chat with MCP tool calling."""

    @abstractmethod
    async def generate_chat_response(
        self,
        message: str,
        history: List[Dict[str, str]],
        model: str | None = None,
    ) -> ChatTurnResult:
        """Generate a grounded response using MCP tools."""
