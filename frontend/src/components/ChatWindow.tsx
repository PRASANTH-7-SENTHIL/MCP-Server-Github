import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import type { ChatMessageItem } from '../types/dashboard';
import { ChatMessage } from './ChatMessage';

interface ChatWindowProps {
  messages: ChatMessageItem[];
  isLoading: boolean;
}

export function ChatWindow({ messages, isLoading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-5">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {isLoading && (
          <div className="animate-message-in flex items-center gap-3">
            <div className="brand-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/20 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-[#22294B] bg-[#0C1025] px-4 py-3 text-xs text-[#A4AAC7]">
              <span>Contacting FastAPI backend</span>
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="typing-dot-1 h-1.5 w-1.5 rounded-full bg-[#7C8CFF]" />
                <span className="typing-dot-2 h-1.5 w-1.5 rounded-full bg-[#7C8CFF]" />
                <span className="typing-dot-3 h-1.5 w-1.5 rounded-full bg-[#7C8CFF]" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
