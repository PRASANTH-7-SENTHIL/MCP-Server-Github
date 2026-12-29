# API Documentation

> **Phase 1 Status:** Only root and health-check endpoints are implemented. Chatbot and integration endpoints will be added in Phase 3+.

## Implemented Endpoints (Phase 1)

### `GET /`
Returns basic service metadata.

**Example Response (`200 OK`)**
```json
{
  "service": "MCP Server for GitHub",
  "version": "0.1.0",
  "phase": "1 - Project Foundation",
  "health": "/api/health",
  "docs": "/docs"
}
```

### `GET /api/health`
Verifies backend API availability and checks whether the centralized `knowledge/` files are present.

**Example Response (`200 OK`)**
```json
{
  "status": "ok",
  "service": "MCP Server for GitHub",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-12-29T09:18:00+00:00",
  "checks": {
    "api": "ok",
    "knowledge_base": "ok",
    "knowledge_files_found": "8/8",
    "gemini_api_key": "not_configured",
    "github_username": "placeholder",
    "mcp_server": "pending_phase_2"
  }
}
```

## Planned Endpoints (Future Phases)

- `POST /api/chat` — AI recruiter chatbot endpoint (Phase 3).
- `GET /api/github/*` — Optional proxy endpoints if required by the frontend (Phase 5).
