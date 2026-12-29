import { X } from 'lucide-react';
import type { MCPToolDefinition } from '../types/dashboard';

interface ToolDetailModalProps {
  tool: MCPToolDefinition | null;
  onClose: () => void;
}

export function ToolDetailModal({ tool, onClose }: ToolDetailModalProps) {
  if (!tool) return null;

  const entries = Object.entries(tool.inputSchema);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tool-modal-title"
        className="relative z-10 w-full max-w-lg rounded-2xl border border-[#22294B] bg-[#0C1025] p-6 shadow-2xl animate-message-in"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#22294B] bg-[#10152D] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#A4AAC7]">
              {tool.category} tool
            </span>
            <h2
              id="tool-modal-title"
              className="mt-2 font-mono text-base font-semibold text-[#F5F6FF]"
            >
              {tool.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#A4AAC7] hover:bg-[#10152D] hover:text-[#F5F6FF] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#A4AAC7]">
          {tool.description}
        </p>

        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A4AAC7]">
            Input Schema
          </h3>
          {entries.length === 0 ? (
            <p className="mt-2 rounded-xl border border-[#22294B] bg-[#08091B] p-3 text-xs text-[#A4AAC7]">
              No input parameters required.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {entries.map(([key, field]) => (
                <div
                  key={key}
                  className="rounded-xl border border-[#22294B] bg-[#08091B] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-semibold text-[#9C88FF]">
                      {key}
                    </code>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-[#10152D] px-1.5 py-0.5 font-mono text-[10px] text-[#A4AAC7]">
                        {field.type}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          field.required
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-[#22294B] text-[#A4AAC7]'
                        }`}
                      >
                        {field.required ? 'required' : 'optional'}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-[#A4AAC7]">
                    {field.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#22294B] pt-4 text-xs">
          <span className="text-[#A4AAC7]">Runtime Status</span>
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              tool.executionStatus === 'ready'
                ? 'text-[#20C997]'
                : 'text-amber-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                tool.executionStatus === 'ready' ? 'bg-[#20C997]' : 'bg-amber-400'
              }`}
            />
            {tool.executionStatus === 'ready'
              ? 'Active on MCP Server'
              : 'Scheduled for Phase 2'}
          </span>
        </div>
      </div>
    </div>
  );
}
