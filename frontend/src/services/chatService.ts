import type { ChatSource } from '../types/dashboard';
import { API_BASE_URL } from './apiConfig';

export interface ChatApiRequest {
  message: string;
  model: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface ChatApiResponse {
  reply: string;
  sources?: ChatSource[];
  tools_used?: string[];
  model?: string;
}

export class ChatApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
  }
}

/**
 * Calls the real FastAPI chatbot endpoint (POST /api/chat).
 * Never returns fabricated AI responses when the backend is unavailable.
 */
export async function sendChatMessage(
  payload: ChatApiRequest
): Promise<ChatApiResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ChatApiError(
      `Unable to reach the FastAPI backend at ${API_BASE_URL}. Start the backend server to connect to the live API.`,
      0
    );
  }

  if (response.status === 404) {
    throw new ChatApiError(
      'The backend endpoint (POST /api/chat) was not found. Make sure the latest FastAPI backend is running.',
      404
    );
  }

  if (!response.ok) {
    let detail = `Backend returned HTTP ${response.status}.`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // keep default detail
    }
    throw new ChatApiError(detail, response.status);
  }

  return (await response.json()) as ChatApiResponse;
}
