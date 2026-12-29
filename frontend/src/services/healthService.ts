import type { HealthCheckResponse } from '../types/health';
import { API_BASE_URL } from './apiConfig';

export interface LiveMcpToolItem {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
}

export interface LiveMcpToolsResponse {
  connected: boolean;
  transport: string;
  count: number;
  tools: LiveMcpToolItem[];
}

export async function fetchHealthStatus(): Promise<HealthCheckResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return (await response.json()) as HealthCheckResponse;
}

export async function fetchLiveMcpTools(): Promise<LiveMcpToolsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/mcp/tools`);
  if (!response.ok) {
    throw new Error(`MCP tools check failed with status ${response.status}`);
  }
  return (await response.json()) as LiveMcpToolsResponse;
}
