import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import type {
  GeminiModelOption,
  MCPConnectionState,
} from '../types/dashboard';
import { ConnectionStatus } from './ConnectionStatus';
import { ModelSelector } from './ModelSelector';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  mcpState: MCPConnectionState;
  mcpDetail: string;
  onRefreshHealth: () => void;
  models: GeminiModelOption[];
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  isLoading,
  mcpState,
  mcpDetail,
  onRefreshHealth,
  models,
  selectedModel,
  onSelectModel,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      140
    )}px`;
  }, [value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (value.trim() && !isLoading) {
        onSend();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div className="shrink-0 px-2.5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
      <div className="mx-auto max-w-4xl rounded-2xl border border-[#22294B] bg-[#0C1025] p-2.5 sm:p-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-colors focus-within:border-[#563BFF]/60">
        {/* Toolbar Row */}
        <div className="mb-2 sm:mb-2.5 flex items-center justify-between gap-2">
          <ConnectionStatus
            state={mcpState}
            detail={mcpDetail}
            onRefresh={onRefreshHealth}
          />

          <ModelSelector
            models={models}
            selectedModel={selectedModel}
            onSelect={onSelectModel}
          />
        </div>

        {/* Input Row */}
        <div className="flex items-end gap-2">
          <div className="flex flex-1 items-center rounded-xl border border-[#22294B] bg-[#10152D] px-3.5 py-2 transition-colors focus-within:border-[#386BFF]/60">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about Prasanth..."
              aria-label="Ask a question about Prasanth"
              className="w-full resize-none bg-transparent text-base sm:text-sm text-[#F5F6FF] placeholder-[#7C83A6] focus:outline-none max-h-[140px]"
            />
          </div>

          <button
            type="button"
            disabled={!canSend}
            onClick={onSend}
            aria-label="Send message"
            className={`flex h-10 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
              canSend
                ? 'brand-gradient btn-glow text-white hover:brightness-110 active:scale-95'
                : 'border border-[#22294B] bg-[#10152D] text-[#666E94] cursor-not-allowed'
            }`}
          >
            <SendHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
