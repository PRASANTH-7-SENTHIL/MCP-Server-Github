# System Architecture — MCP Server for GitHub

## Overview

**MCP Server for GitHub** is a centralized, AI-powered recruiter information platform built on the **Model Context Protocol (MCP)**. It provides **three independent recruiter access options** backed by **one common remote MCP server** and **one candidate knowledge base** — never three separate backend systems.

## High-Level Architecture

```text
                       Recruiters Worldwide
                                |
        +-----------------------+-----------------------+
        |                       |                       |
   Option A                Option B                Option C
 Public Chatbot         AI Applications         GitHub Profile
 (React Website)          (Direct MCP)        (Repository Access)
        |                       |                       |
     FastAPI                    |                       |
        |                       |                       |
  Google Gemini                 |                       |
        |                       |                       |
   MCP Client                   |                       |
        +-----------------------+-----------------------+
                                |
                   Common Remote MCP Server
             (Python · Official MCP SDK · Streamable HTTP)
                   (also supports STDIO locally)
                                |
                +---------------+---------------+
                |                               |
     Candidate Knowledge Base             GitHub REST API
    (knowledge/*.json & docs)          (Public Read-Only)
                |                               |
                +---------------+---------------+
                                |
                       Structured Results
```

## Architectural Principles

1. **Single Source of Truth**: All candidate data lives in `knowledge/` (JSON files) and public GitHub repositories.
2. **Centralized MCP Server**: `mcp_server/` exposes candidate and GitHub tools over Streamable HTTP (remote) and STDIO (local). Both the FastAPI chatbot backend (via an MCP client) and external MCP-compatible AI apps call the exact same server.
3. **Backend-Only AI Integration**: Google Gemini API keys stay strictly inside `backend/`. The frontend never receives API keys or talks directly to Gemini.
4. **Honest & Verifiable Data**: No fabricated CGPA, dates, responsibilities, or project completion claims. Missing data is represented explicitly with `null` or clearly marked placeholders.
5. **Read-Only Public GitHub Access**: No write scopes or repository modifications are permitted.
6. **Separation of Concerns**:
   - `frontend/`: React + TypeScript + Vite + Tailwind CSS recruiter website (UI design to be finalized per user instructions).
   - `backend/`: FastAPI gateway, modular AI provider layer (Gemini tool/function calling), and MCP client.
   - `mcp_server/`: Independent Python MCP server exposing validated tools and resources.
   - `knowledge/`: Version-controlled JSON/Markdown candidate knowledge base.
   - `tests/`: Automated unit and integration tests.
   - `docs/`: Architecture, API, MCP connection, and deployment guides.

## Planned Components by Phase

- **Phase 1 (Current)**: Monorepo structure, environment template, draft knowledge base, FastAPI backend config & health check, frontend foundation, documentation.
- **Phase 2**: Official Python MCP SDK server (`mcp_server/`) with 12 tools (7 candidate + 5 GitHub), MCP resources, STDIO & Streamable HTTP transports.
- **Phase 3**: FastAPI chatbot endpoint, Google Gemini tool calling, MCP client integration, recruiter chatbot UI.
- **Phase 4**: Remote MCP endpoint configuration, client verification, connection guides.
- **Phase 5**: Full GitHub REST API integration and website repository views.
- **Phase 6**: End-to-end testing, rate limiting, input validation, CORS & security hardening.
- **Phase 7**: Production deployment (Vercel for frontend, Railway for backend & remote MCP server).

## Security Design

- Secrets managed via environment variables (`.env` excluded from Git; `.env.example` documented).
- CORS restricted to allowed origins (`ALLOWED_ORIGINS`) and locked down to the production frontend domain on deploy.
- Rate limiting and request-size limits planned for public endpoints.
- External GitHub content treated as untrusted data and read-only.
