# Deployment Guide (Render + Vercel)

This project deploys cleanly using **two platforms**:

| Component | Platform | URL Format |
| :--- | :--- | :--- |
| React + TypeScript + Vite frontend (`frontend/`) | **Vercel** | `https://YOUR-VERCEL-PROJECT.vercel.app` |
| FastAPI backend + Remote MCP Server (`/mcp`) | **Render** | `https://YOUR-RENDER-SERVICE.onrender.com` |

> **Important:** The MCP Streamable HTTP endpoint (`/mcp`) is mounted directly inside the FastAPI ASGI app (`MOUNT_MCP_IN_APP=true`), so **one Render Web Service** serves Option A (`/api/chat`), Option B (`/mcp`), and Option C (`/api/github/*`).

---

## Step 1 — Push to GitHub

```powershell
cd "c:\Users\Prasanth S\OneDrive\Documents\MCP-Server-Github"
git init
git add .
git status   # verify .env and backend/.venv are NOT staged
git commit -m "Release: MCP Server for GitHub (Phases 1-7 ready)"
git branch -M main
git remote add origin https://github.com/prasanth-7-senthil/mcp-server-for-github.git
git push -u origin main
```

---

## Step 2 — Deploy Backend + Remote MCP on Render

1. Go to [render.com](https://render.com) → **New → Web Service** (or **New → Blueprint** using `render.yaml`).
2. Connect your GitHub repository: `mcp-server-for-github`.
3. Configure:
   - **Root Directory:** `.` *(repo root — required so `backend/`, `mcp_server/`, and `knowledge/` are all deployed together)*
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/health`
4. Add **Environment Variables** in Render (never commit real values):

| Key | Value |
| :--- | :--- |
| `ENVIRONMENT` | `production` |
| `GEMINI_API_KEY` | *(your rotated Gemini API key)* |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |
| `GITHUB_USERNAME` | `prasanth-7-senthil` |
| `GITHUB_TOKEN` | *(optional read-only token for higher rate limits)* |
| `FRONTEND_URL` | `https://YOUR-VERCEL-PROJECT.vercel.app` *(update right after Vercel deploy)* |
| `MOUNT_MCP_IN_APP` | `true` |
| `MCP_TRANSPORT_MODE` | `auto` |
| `RATE_LIMIT_PER_MINUTE` | `30` |

5. Deploy and verify:
   - `GET https://YOUR-RENDER-SERVICE.onrender.com/health` → `200 OK`
   - `GET https://YOUR-RENDER-SERVICE.onrender.com/api/mcp/tools` → lists 12 tools
   - `https://YOUR-RENDER-SERVICE.onrender.com/mcp` → Remote MCP Streamable HTTP endpoint

---

## Step 3 — Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**.
2. Import `mcp-server-for-github`.
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variables** in Vercel:

| Key | Value |
| :--- | :--- |
| `VITE_API_BASE_URL` | `https://YOUR-RENDER-SERVICE.onrender.com` *(no trailing slash)* |
| `VITE_MCP_SERVER_URL` | *(optional — auto-derived as `${VITE_API_BASE_URL}/mcp`)* |

5. Deploy! Copy your actual `https://YOUR-VERCEL-PROJECT.vercel.app` URL and set it as `FRONTEND_URL` in Render (this triggers CORS update automatically on redeploy).

---

## Troubleshooting

- **CORS error in browser:** Ensure `FRONTEND_URL` in Render matches the exact Vercel URL (including `https://`, **no trailing slash**). Localhost is blocked automatically when `ENVIRONMENT=production`.
- **Render free tier cold start:** The first request after idle takes ~30–50s to wake up. Refresh once `/health` responds `200 OK`.
- **421 / Host error on `/mcp`:** `MOUNT_MCP_IN_APP=true` automatically configures FastMCP transport security for Render's reverse proxy.
- **429 rate limit:** Triggered at `RATE_LIMIT_PER_MINUTE` (30/min per IP) on `/api/chat` and `/api/github/*`.
