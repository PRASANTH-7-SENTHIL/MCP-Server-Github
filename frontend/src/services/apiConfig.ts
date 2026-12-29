/**
 * Centralized API and MCP endpoint configuration.
 * Localhost fallbacks are enabled strictly in Vite development mode (import.meta.env.DEV).
 */

const rawApiBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/$/, '');

export const API_BASE_URL =
  rawApiBase || (import.meta.env.DEV ? 'http://localhost:8000' : '');

const rawMcpUrl = (import.meta.env.VITE_MCP_SERVER_URL ?? '').trim().replace(/\/$/, '');

export const MCP_SERVER_URL =
  rawMcpUrl ||
  (rawApiBase
    ? `${rawApiBase}/mcp`
    : import.meta.env.DEV
      ? 'http://127.0.0.1:8001/mcp'
      : 'https://YOUR-RENDER-SERVICE.onrender.com/mcp');
