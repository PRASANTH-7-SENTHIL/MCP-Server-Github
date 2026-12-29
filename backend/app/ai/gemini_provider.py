"""Google Gemini AI provider with native tool/function calling backed by MCP."""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Set

import httpx

from app.ai.base import AIProvider, AIProviderError, ChatSourceRef, ChatTurnResult
from app.services.mcp_client import MCPClientError, MCPClientService

logger = logging.getLogger(__name__)

GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
MAX_TOOL_ITERATIONS = 5

SYSTEM_INSTRUCTION = (
    "You are the AI Recruiter Assistant representing **Prasanth S.** to recruiters "
    "worldwide. Write in a polished, executive, recruiter-friendly tone.\n"
    "Strict accuracy rules:\n"
    "1. Always call the provided MCP tools to retrieve verified candidate and GitHub "
    "data before answering.\n"
    "2. Never fabricate, guess, or embellish facts. Never invent CGPA, internship "
    "responsibilities, employment dates, or unverified metrics.\n"
    "3. Clearly distinguish ongoing projects from completed ones in plain English "
    "(e.g., 'Currently in development').\n"
    "4. If a detail is unavailable or not yet confirmed, mention it briefly and naturally "
    "(e.g., 'Additional details are available upon request.'). NEVER output internal "
    "system/JSON terms like `draft_pending_verification`, `verification_needed`, "
    "`in_development`, or 'data verification protocols'.\n"
    "Formatting rules:\n"
    "- Start with a crisp 1–2 sentence executive summary.\n"
    "- Organize details under clean Markdown `###` headings (NO emojis in headings).\n"
    "- Use concise bullet points with **bold labels** (e.g., **Role:**, **Period:**, "
    "**Technologies:**).\n"
    "- Include clickable Markdown links only when URLs are returned by MCP tools."
)


def _clean_schema_for_gemini(schema: Dict[str, Any]) -> Dict[str, Any]:
    """Convert MCP JSON Schema into a Gemini-compatible parameter schema."""
    if not isinstance(schema, dict):
        return {"type": "object", "properties": {}}

    def _convert(node: Any) -> Any:
        if not isinstance(node, dict):
            return node

        # Handle nullable Pydantic anyOf: [{type: "string"}, {type: "null"}]
        if "anyOf" in node and isinstance(node["anyOf"], list):
            non_null = [
                branch
                for branch in node["anyOf"]
                if isinstance(branch, dict) and branch.get("type") != "null"
            ]
            if non_null:
                merged = dict(non_null[0])
                if "description" in node and "description" not in merged:
                    merged["description"] = node["description"]
                return _convert(merged)

        allowed_keys = {"type", "description", "enum", "properties", "required", "items"}
        cleaned: Dict[str, Any] = {}
        for key, value in node.items():
            if key not in allowed_keys:
                continue
            if key == "type" and isinstance(value, str):
                cleaned[key] = value.lower()
            elif key == "properties" and isinstance(value, dict):
                cleaned[key] = {k: _convert(v) for k, v in value.items()}
            elif key == "items":
                cleaned[key] = _convert(value)
            else:
                cleaned[key] = value
        return cleaned

    converted = _convert(schema)
    if "type" not in converted:
        converted["type"] = "object"
    if converted.get("type") == "object" and "properties" not in converted:
        converted["properties"] = {}
    return converted


def _extract_sources(
    tool_name: str,
    tool_result: Dict[str, Any],
    seen: Set[str],
    sources: List[ChatSourceRef],
) -> None:
    src = str(tool_result.get("source") or tool_name)
    if src.startswith("knowledge/") and src not in seen:
        seen.add(src)
        sources.append(ChatSourceRef(label=src, type="knowledge"))
    elif src == "github_api":
        data = tool_result.get("data")
        if isinstance(data, dict):
            profile_url = data.get("profile_url") or data.get("html_url")
            if isinstance(profile_url, str) and profile_url not in seen:
                seen.add(profile_url)
                sources.append(
                    ChatSourceRef(label=f"GitHub ({tool_name})", type="github", url=profile_url)
                )
            elif "github_api" not in seen:
                seen.add("github_api")
                sources.append(ChatSourceRef(label="GitHub REST API", type="github"))


class GeminiProvider(AIProvider):
    """Gemini REST API provider executing function calls through MCPClientService."""

    def __init__(
        self,
        api_key: str,
        default_model: str,
        mcp_client: MCPClientService,
        timeout_seconds: float = 30.0,
    ) -> None:
        self.api_key = api_key.strip()
        self.default_model = default_model.strip() or "gemini-3.5-flash-lite"
        self.mcp_client = mcp_client
        self.timeout_seconds = timeout_seconds

    def _validate_api_key(self) -> None:
        if not self.api_key or self.api_key == "your_gemini_api_key_here":
            raise AIProviderError(
                "GEMINI_API_KEY is not configured in the backend environment.",
                status_code=503,
            )

    async def _call_gemini(
        self, model: str, payload: Dict[str, Any]
    ) -> Dict[str, Any]:
        url = f"{GEMINI_API_BASE}/{model}:generateContent"
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self.api_key,
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                response = await client.post(url, headers=headers, json=payload)
        except httpx.TimeoutException as exc:
            raise AIProviderError(
                "Google Gemini request timed out. Please try again.", status_code=504
            ) from exc
        except httpx.RequestError as exc:
            logger.warning("Gemini network error: %s", exc)
            raise AIProviderError(
                "Unable to connect to the Google Gemini API.", status_code=502
            ) from exc

        if response.status_code == 429:
            raise AIProviderError(
                "Gemini API rate limit exceeded. Please wait briefly and retry.",
                status_code=429,
            )
        if response.status_code in {401, 403}:
            raise AIProviderError(
                "Gemini API authentication failed. Verify GEMINI_API_KEY in backend .env.",
                status_code=502,
            )
        if response.status_code >= 400:
            detail = f"Gemini API returned HTTP {response.status_code}."
            try:
                body = response.json()
                err_msg = body.get("error", {}).get("message")
                if isinstance(err_msg, str) and err_msg:
                    detail = f"Gemini API error ({response.status_code}): {err_msg}"
            except ValueError:
                pass
            raise AIProviderError(detail, status_code=502)

        try:
            return response.json()
        except ValueError as exc:
            raise AIProviderError(
                "Invalid JSON response received from Gemini API.", status_code=502
            ) from exc

    async def generate_chat_response(
        self,
        message: str,
        history: List[Dict[str, str]],
        model: str | None = None,
    ) -> ChatTurnResult:
        self._validate_api_key()
        target_model = (model or self.default_model).strip() or self.default_model

        # Build conversation contents
        contents: List[Dict[str, Any]] = []
        for turn in history[-12:]:
            role = "model" if turn.get("role") == "assistant" else "user"
            text = str(turn.get("content") or "").strip()
            if text:
                contents.append({"role": role, "parts": [{"text": text}]})
        contents.append({"role": "user", "parts": [{"text": message.strip()}]})

        tools_used: List[str] = []
        sources: List[ChatSourceRef] = []
        seen_sources: Set[str] = set()

        try:
            async with self.mcp_client.session() as (session, _transport):
                listed = await session.list_tools()
                function_declarations = [
                    {
                        "name": tool.name,
                        "description": tool.description or tool.name,
                        "parameters": _clean_schema_for_gemini(
                            tool.inputSchema or {"type": "object", "properties": {}}
                        ),
                    }
                    for tool in listed.tools
                ]

                for _iteration in range(MAX_TOOL_ITERATIONS):
                    payload: Dict[str, Any] = {
                        "system_instruction": {"parts": [{"text": SYSTEM_INSTRUCTION}]},
                        "contents": contents,
                        "tools": [{"functionDeclarations": function_declarations}],
                        "generationConfig": {
                            "temperature": 0.2,
                        },
                    }

                    data = await self._call_gemini(target_model, payload)
                    candidates = data.get("candidates") or []
                    if not candidates:
                        raise AIProviderError(
                            "Gemini returned no response candidates.", status_code=502
                        )

                    content_obj = candidates[0].get("content") or {}
                    parts = content_obj.get("parts") or []
                    function_calls = [
                        part["functionCall"] for part in parts if "functionCall" in part
                    ]

                    if not function_calls:
                        reply_text = "\n".join(
                            part["text"]
                            for part in parts
                            if isinstance(part.get("text"), str)
                        ).strip()
                        if not reply_text:
                            raise AIProviderError(
                                "Gemini returned an empty response.", status_code=502
                            )
                        return ChatTurnResult(
                            reply=reply_text,
                            model=target_model,
                            tools_used=tools_used,
                            sources=sources,
                        )

                    # Append model's tool-call turn verbatim
                    contents.append({"role": "model", "parts": parts})

                    # Execute each requested MCP tool and feed responses back
                    response_parts: List[Dict[str, Any]] = []
                    for fc in function_calls:
                        name = str(fc.get("name", ""))
                        args = fc.get("args") or {}
                        if not isinstance(args, dict):
                            args = {}

                        if name not in tools_used:
                            tools_used.append(name)

                        try:
                            raw_result = await session.call_tool(name, args)
                            parsed_result = self.mcp_client.parse_tool_result(raw_result)
                        except Exception as exc:
                            logger.warning("MCP tool '%s' failed: %s", name, exc)
                            parsed_result = {
                                "ok": False,
                                "error": f"Tool '{name}' failed: {exc}",
                            }

                        _extract_sources(name, parsed_result, seen_sources, sources)

                        response_parts.append(
                            {
                                "functionResponse": {
                                    "name": name,
                                    "response": parsed_result,
                                }
                            }
                        )

                    contents.append({"role": "user", "parts": response_parts})

                raise AIProviderError(
                    "Exceeded maximum MCP tool-calling steps while generating an answer.",
                    status_code=502,
                )
        except MCPClientError as exc:
            raise AIProviderError(str(exc), status_code=503) from exc
