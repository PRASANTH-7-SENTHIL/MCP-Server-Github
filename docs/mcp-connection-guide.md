# MCP Connection Guide (Option B – Remote MCP Server)

The centralized **MCP Server for GitHub** is built with the official Python MCP SDK (`mcp==1.30.0`) and exposes **12 tools** and **8 resources** over:

- **Streamable HTTP** (recommended for remote recruiter connections):
  - Local: `http://127.0.0.1:8001/mcp`
  - Production (after Phase 7 deployment): `https://<your-railway-domain>/mcp`
- **STDIO** (for local development & clients that only support local process transports).

> **Important compatibility note:** Not every MCP-compatible AI application supports direct remote Streamable HTTP URLs yet. Check your client version below and use the STDIO or `mcp-remote` bridge option if your client requires it.

---

## 1. Quick Verification (Python MCP Client)

Start the Streamable HTTP server:

```powershell
backend\.venv\Scripts\python.exe mcp_server\server.py --transport streamable-http --host 127.0.0.1 --port 8001
```

Discover and invoke tools via the official Python MCP SDK:

```python
import asyncio
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

async def main():
    async with streamablehttp_client("http://127.0.0.1:8001/mcp") as (read, write, _):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = await session.list_tools()
            print("Discovered tools:", [t.name for t in tools.tools])
            result = await session.call_tool("get_profile", {})
            print(result)

asyncio.run(main())
```

---

## 2. VS Code (MCP Support)

Add to `.vscode/mcp.json` (or User Settings → MCP):

```json
{
  "servers": {
    "mcp-server-for-github": {
      "type": "http",
      "url": "https://<your-railway-domain>/mcp"
    }
  }
}
```

For local testing, replace the URL with `http://127.0.0.1:8001/mcp`.

---

## 3. Cursor

Open **Settings → MCP → Add new global MCP server** and add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "mcp-server-for-github": {
      "url": "https://<your-railway-domain>/mcp"
    }
  }
}
```

*(Older Cursor versions that do not support Streamable HTTP directly can use `npx -y mcp-remote https://<your-railway-domain>/mcp` via stdio.)*

---

## 4. Claude Desktop

Claude Desktop supports remote MCP connectors (on supported plans/versions via **Settings → Connectors**) or local config in `claude_desktop_config.json`.

**Option A — Remote URL via `mcp-remote` bridge (works on desktop):**

```json
{
  "mcpServers": {
    "mcp-server-for-github": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://<your-railway-domain>/mcp"
      ]
    }
  }
}
```

**Option B — Local STDIO (when running from a cloned repo):**

```json
{
  "mcpServers": {
    "mcp-server-for-github": {
      "command": "C:\\Users\\Prasanth S\\OneDrive\\Documents\\MCP-Server-Github\\backend\\.venv\\Scripts\\python.exe",
      "args": [
        "C:\\Users\\Prasanth S\\OneDrive\\Documents\\MCP-Server-Github\\mcp_server\\server.py",
        "--transport",
        "stdio"
      ]
    }
  }
}
```

> Logs are sent to `stderr` in STDIO mode so `stdout` stays clean for JSON-RPC frames.

---

## 5. Available Tools (12) & Resources (8)

### Candidate Information Tools (7)
- `get_profile` — Name, headline, degree, college, career interests, summary, public links.
- `get_education` — Academic background (never invents missing CGPA).
- `get_skills` — Skills by category (optional `category` filter + aliases).
- `get_projects` — Documented projects with status & technologies (optional `status` filter).
- `get_experience` — Internship, leadership, and entrepreneurship entries.
- `get_achievements` — Awards, hackathons, paper presentations, expos, ideathon.
- `search_knowledge` — Keyword search across `knowledge/*.json`.

### Read-Only GitHub Tools (5)
- `get_github_profile` — Public GitHub profile metadata.
- `search_github_repositories` — List or search public repositories.
- `get_github_repository` — Detailed repository metadata.
- `get_github_readme` — Decoded README content (safely truncated if oversized).
- `get_github_file` — Read-only file or directory contents (path traversal rejected).

### Resources (8)
`candidate://profile`, `candidate://education`, `candidate://skills`, `candidate://projects`, `candidate://experience`, `candidate://achievements`, `candidate://certifications`, `candidate://github`

---

## 6. Security Notes

- **Read-only**: No write tools are exposed; the server cannot modify GitHub repositories or candidate files.
- **No secrets exposed**: API keys and GitHub tokens stay strictly in server environment variables.
- **Input validation**: Repo names and file paths reject traversal attempts (`..`, absolute paths), and large file contents are truncated safely.
- **HTTPS required in production**: Always deploy the remote `/mcp` endpoint behind HTTPS (handled automatically by Railway in Phase 7).
