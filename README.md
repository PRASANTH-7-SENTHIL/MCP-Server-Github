<div align="center">

# MCP Server for GitHub

### AI-Powered Recruiter Information Platform built on the Model Context Protocol (MCP)

[![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.170-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![MCP](https://img.shields.io/badge/MCP_SDK-1.30-563BFF?style=for-the-badge)](https://modelcontextprotocol.io/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-20C997?style=for-the-badge)](LICENSE)

*One centralized MCP server. One verified candidate knowledge base. Three independent ways for recruiters to explore.*

[Architecture](#-architecture) · [Access Options](#-three-recruiter-access-options) · [MCP Tools](#-mcp-tools-12) · [Quick Start](#-local-development) · [Deployment](#-deployment-render--vercel) · [Security](#-security)

</div>

---

## Overview

**MCP Server for GitHub** is a production-oriented, AI-powered recruiter platform that lets recruiters and hiring managers explore **Prasanth S.**'s profile, technical skills, education, projects, experience, achievements, and live public GitHub repositories using **natural language** or **MCP-compatible AI clients**.

Instead of maintaining three separate backends, every access path connects to **one centralized Python MCP server** backed by structured candidate JSON files and the read-only GitHub REST API.

---

## Three Recruiter Access Options

| Option | Interface | How It Works |
| :--- | :--- | :--- |
| **Option A** | **AI Recruiter Chatbot Website** | Dark-mode React + TypeScript dashboard communicating with FastAPI + Google Gemini (`gemini-3.5-flash-lite`) native tool calling through an MCP client. |
| **Option B** | **Remote MCP Server (`/mcp`)** | Connect Claude Desktop, Cursor, VS Code, or any MCP-compatible client directly via **Streamable HTTP** (remote) or **STDIO** (local). |
| **Option C** | **Public GitHub Explorer** | Live public GitHub profile, repository search, pinned profile repository, and GitHub-style sanitized README previews powered strictly by MCP. |

---

## Architecture

```mermaid
flowchart TD
    R["Recruiters Worldwide"]
    A["Option A: React Dashboard (Vercel)"]
    B["Option B: External AI Clients (Claude / Cursor / VS Code)"]
    C["Option C: GitHub Explorer UI"]
    API["FastAPI Backend (Render)"]
    LLM["Google Gemini API (Tool Calling)"]
    CLIENT["MCP Client (Streamable HTTP / STDIO)"]
    MCP["Centralized Python MCP Server (/mcp)"]
    KB["Candidate Knowledge Base (knowledge/*.json)"]
    GH["GitHub REST API (Public Read-Only)"]

    R --> A
    R --> B
    R --> C
    A --> API
    C --> API
    API --> LLM
    LLM --> CLIENT
    B --> MCP
    CLIENT --> MCP
    MCP --> KB
    MCP --> GH
```

---

## Key Features

- **Dark-Mode AI Recruiter Dashboard** — Responsive across desktop, tablet, and mobile (`h-dvh`, safe-area padding, collapsible sidebar, slide-over candidate info drawer).
- **Grounded Gemini Tool Calling** — Strictly answers using retrieved MCP tool data with executive formatting (clean headings, bullets, clickable links, and source badges). Never invents CGPA, dates, or unverified claims.
- **Embedded Remote MCP Endpoint** — FastMCP Streamable HTTP server mounted directly inside FastAPI at `/mcp` so **one Render Web Service** serves `/api/*`, `/health`, and `/mcp`.
- **Dual Transport Support** — Streamable HTTP for remote deployments and STDIO for local desktop MCP clients.
- **Live GitHub Explorer** — Real-time public profile stats, keyword repository search, automatic **Pinned Profile Repository** sorting, and sanitized GitHub-style Markdown + HTML README viewer (`react-markdown`, `remark-gfm`, `rehype-raw`, `rehype-sanitize`).
- **Built-In Hardening** — Sliding-window per-IP rate limiting, request-size caps, security headers, strict production CORS, and path-traversal guards.

---

## MCP Tools (12)

### Candidate Information Tools (7)
*Backed by `knowledge/*.json`*

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `get_profile` | Candidate summary, headline, degree, college, career interests, and public links. | None |
| `get_education` | Academic background, degree, institution, period, and CGPA. | None |
| `get_skills` | Technical skills organized by category (supports friendly aliases like `iot`, `cloud`, `genai`). | `category?` |
| `get_projects` | Documented software and hardware projects with status and technologies. | `status?` |
| `get_experience` | Internship (SAIL), campus leadership, and entrepreneurship entries. | None |
| `get_achievements` | Awards, hackathon participations, paper presentations, expos, and ideathon. | None |
| `search_knowledge` | Case-insensitive keyword search across the centralized knowledge base. | `query`, `max_results?` |

### Read-Only GitHub Tools (5)
*Backed by the public GitHub REST API*

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `get_github_profile` | Public GitHub bio, repository count, followers, following, and profile link. | None |
| `search_github_repositories` | List or search public repositories (profile repo always pinned first). | `query?`, `limit?` |
| `get_github_repository` | Detailed metadata (language, stars, forks, license, topics, timestamps). | `repo_name` |
| `get_github_readme` | Decoded README content (safely truncated if oversized). | `repo_name` |
| `get_github_file` | Read-only file content or directory listing with path-traversal protection. | `repo_name`, `file_path` |

### MCP Resources (8)
`candidate://profile` · `candidate://education` · `candidate://skills` · `candidate://projects` · `candidate://experience` · `candidate://achievements` · `candidate://certifications` · `candidate://github`

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS v4, Lucide React, `react-markdown`, `remark-gfm`, `rehype-raw`, `rehype-sanitize` |
| **Backend** | Python 3.12+, FastAPI, Pydantic Settings, Uvicorn, HTTPX |
| **AI & MCP** | Google Gemini API (`gemini-3.5-flash-lite` default), Official Python MCP SDK (`mcp==1.30.0`, Streamable HTTP + STDIO) |
| **Data** | Structured JSON (`knowledge/`) + Public GitHub REST API (read-only) |
| **Hosting** | **Vercel** (Frontend) · **Render** (Single Web Service for FastAPI + `/mcp`) |

---

## Project Structure

```text
mcp-server-for-github/
├── frontend/               # React + TypeScript + Vite + Tailwind CSS dashboard
│   ├── src/
│   │   ├── assets/         # Bundled profile image
│   │   ├── components/     # Sidebar, Header, WelcomeScreen, ChatWindow, ChatInput, CandidateInfo
│   │   ├── data/           # Mirror of candidate knowledge & Gemini model options
│   │   ├── pages/          # Profile, Projects, Skills, Experience, Achievements, GitHub
│   │   ├── services/       # Centralized API config, chat, health, and GitHub services
│   │   └── types/          # TypeScript interfaces
│   └── vercel.json         # SPA rewrites & security headers
├── backend/                # FastAPI gateway + Gemini provider + MCP client
│   ├── app/
│   │   ├── ai/             # Modular AIProvider base + GeminiProvider
│   │   ├── api/            # /health, /api/chat, /api/mcp/tools, /api/github/*
│   │   ├── config/         # Typed Pydantic settings & production CORS rules
│   │   ├── middleware/     # Sliding-window per-IP rate limiter
│   │   ├── services/       # MCPClientService (Streamable HTTP + STDIO)
│   │   └── main.py         # FastAPI app mounting embedded /mcp
│   └── requirements.txt
├── mcp_server/             # Standalone & mountable FastMCP server
│   ├── config/
│   ├── resources/          # 8 candidate:// JSON resources
│   ├── services/           # Knowledge loader & read-only GitHub REST client
│   ├── tools/              # 7 candidate tools + 5 GitHub tools
│   └── server.py           # CLI entry point (stdio | streamable-http)
├── knowledge/              # Single source of truth candidate JSON files
├── tests/                  # 22 pytest tests (health, MCP, chat, GitHub, security)
├── docs/                   # Architecture, API, MCP connection & deployment guides
├── render.yaml             # Render Blueprint (single service from repo root)
├── .env.example            # Safe environment variable template
└── LICENSE
```

---

## Local Development

### Prerequisites
- Python **3.12+**
- Node.js **20+** & npm
- A Google Gemini API key (free tier supported)

### Setup & Run

```powershell
# 1. Clone the repository
git clone https://github.com/prasanth-7-senthil/mcp-server-for-github.git
cd mcp-server-for-github

# 2. Configure local environment variables
cp .env.example .env
# Add your GEMINI_API_KEY and GITHUB_USERNAME (optional read-only GITHUB_TOKEN)

# 3. Create Python virtual environment and install dependencies
python -m venv backend\.venv
backend\.venv\Scripts\pip.exe install -r backend\requirements.txt

# 4. Install frontend dependencies
npm --prefix frontend install

# 5. Run the automated test suite (22 tests)
backend\.venv\Scripts\pytest.exe tests -v

# 6. Start FastAPI Backend + embedded MCP (/mcp) on port 8000
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload

# 7. In a second terminal, start the frontend on port 5173
npm --prefix frontend run dev
```

Open **http://localhost:5173** in your browser.

---

## API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/health` | `GET` | Render health-check endpoint |
| `/api/health` | `GET` | Detailed API & knowledge-base status |
| `/api/chat` | `POST` | AI Recruiter Chatbot (Gemini + MCP tool calling) |
| `/api/mcp/tools` | `GET` | Live tool discovery from the MCP server |
| `/api/github/profile` | `GET` | Public GitHub profile via MCP |
| `/api/github/repos` | `GET` | Search/list public repos (profile repo pinned first) |
| `/api/github/repos/{repo}/readme` | `GET` | Decoded repository README via MCP |
| `/mcp` | `POST` / `GET` | Remote MCP Streamable HTTP endpoint (Option B) |

---

## Deployment (Render + Vercel)

Complete step-by-step instructions are in **[docs/deployment-guide.md](docs/deployment-guide.md)**.

- **Backend + Remote MCP (`/mcp`)** → **Render** using `render.yaml` (deploy from repo root `.`, health check `/health`).
- **Frontend (`frontend/`)** → **Vercel** (`Root Directory: frontend`, `Framework: Vite`, `Output: dist`, env var `VITE_API_BASE_URL`).

| Live Service | URL |
| :--- | :--- |
| **Frontend (Vercel)** | *Add after deployment* |
| **Backend API (Render)** | *Add after deployment* |
| **Remote MCP Endpoint** | *`https://<your-render-service>.onrender.com/mcp`* |

---

## Security

- **Zero secrets in source or frontend** — `GEMINI_API_KEY` and optional read-only `GITHUB_TOKEN` live strictly in Render environment variables. `.env` is excluded via `.gitignore`.
- **Rate limiting** — Per-IP sliding-window limiter (`RATE_LIMIT_PER_MINUTE`) protecting `/api/chat` and `/api/github/*`.
- **Strict production CORS** — Blocks `localhost` and wildcard `*` when `ENVIRONMENT=production`; allows only `FRONTEND_URL`.
- **HTTP security headers** — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **Read-only GitHub access** — No write tools; repo names and file paths reject traversal attempts (`..`, absolute paths), and large files are safely truncated.
- **Sanitized README rendering** — `rehype-sanitize` strips `<script>` tags and unsafe attributes before rendering GitHub Markdown/HTML.

---

## Documentation

- [System Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [MCP Connection Guide (Claude / Cursor / VS Code)](docs/mcp-connection-guide.md)
- [Deployment Guide (Render + Vercel)](docs/deployment-guide.md)

---

## Author

**Prasanth S.**  
B.E. Electrical and Electronics Engineering · Mahendra Engineering College (2023–2027)

[![Portfolio](https://img.shields.io/badge/Portfolio-prasanthsenthil.vercel.app-563BFF?style=flat-square&logo=vercel&logoColor=white)](https://prasanthsenthil.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-prasanth--7--senthil-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/prasanth-7-senthil)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-prasanthsenthil7-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/prasanthsenthil7/)

---

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.
