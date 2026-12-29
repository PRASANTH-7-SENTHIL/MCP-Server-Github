import { Server } from 'lucide-react';
import type { MCPConnectionState } from '../types/dashboard';

interface ConnectionStatusProps {
  state: MCPConnectionState;
  detail: string;
  onRefresh?: () => void;
}

const STATE_CONFIG: Record<
  MCPConnectionState,
  { label: string; dotClass: string; textClass: string }
> = {
  connected: {
    label: 'MCP Server',
    dotClass: 'bg-[#20C997] shadow-[0_0_8px_#20C997]',
    textClass: 'text-[#F5F6FF]',
  },
  connecting: {
    label: 'Connecting...',
    dotClass: 'bg-amber-400 animate-pulse',
    textClass: 'text-amber-200',
  },
  disconnected: {
    label: 'MCP Offline',
    dotClass: 'bg-amber-500',
    textClass: 'text-[#A4AAC7]',
  },
  error: {
    label: 'API Offline',
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-200',
  },
};

export function ConnectionStatus({
  state,
  detail,
  onRefresh,
}: ConnectionStatusProps) {
  const cfg = STATE_CONFIG[state];

  return (
    <button
      type="button"
      onClick={onRefresh}
      title={`${detail} (Click to re-check)`}
      className="inline-flex items-center gap-2 rounded-lg border border-[#22294B] bg-[#10152D] px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[#386BFF]/60"
    >
      <Server className="h-3.5 w-3.5 text-[#A4AAC7]" />
      <span className={cfg.textClass}>{cfg.label}</span>
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${cfg.dotClass}`}
      />
    </button>
  );
}
