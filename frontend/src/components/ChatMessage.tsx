import type { ReactNode } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Sparkles,
  User,
  Wrench,
} from 'lucide-react';
import type { ChatMessageItem } from '../types/dashboard';

interface ChatMessageProps {
  message: ChatMessageItem;
}

function renderInlineFormatting(text: string): ReactNode[] {
  // Split inline code (`...`), bold (**...**), italic (*...*), and markdown links ([label](url))
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#08091B] border border-[#22294B] px-1.5 py-0.5 font-mono text-[12px] text-[#9C88FF]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F5F6FF]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-[#C8CEE8]">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-[#7C8CFF] underline decoration-[#7C8CFF]/40 underline-offset-2 hover:text-[#9FA8FF]"
        >
          {linkMatch[1]}
          <ExternalLink className="h-3 w-3" />
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderMarkdown(content: string): ReactNode {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return blocks.map((block, blockIdx) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const inner = block.slice(3, -3);
      const firstNewline = inner.indexOf('\n');
      const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : '';
      const code = firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner;

      return (
        <div
          key={blockIdx}
          className="my-2.5 overflow-hidden rounded-xl border border-[#22294B] bg-[#08091B]"
        >
          {lang && (
            <div className="border-b border-[#22294B] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#A4AAC7]">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-[#E4E7FF]">
            <code>{code}</code>
          </pre>
        </div>
      );
    }

    const lines = block.split('\n');
    const elements: ReactNode[] = [];
    let listItems: string[] = [];

    const flushList = (keyPrefix: number) => {
      if (listItems.length === 0) return;
      elements.push(
        <ul key={`${keyPrefix}-ul`} className="my-2 list-disc space-y-1 pl-5">
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();
      const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        listItems.push(trimmed.slice(2));
      } else if (trimmed === '---' || trimmed === '***') {
        flushList(lineIdx);
        elements.push(
          <hr key={lineIdx} className="my-3 border-[#22294B]" />
        );
      } else if (headingMatch) {
        flushList(lineIdx);
        const level = headingMatch[1].length;
        const headingText = headingMatch[2];
        elements.push(
          <h3
            key={lineIdx}
            className={
              level === 1
                ? 'pt-2 text-base font-semibold text-[#F5F6FF]'
                : level === 2
                  ? 'pt-2 text-[15px] font-semibold text-[#F5F6FF]'
                  : 'pt-2.5 text-[13.5px] font-semibold tracking-wide text-[#B9B0FF] border-b border-[#22294B]/60 pb-1'
            }
          >
            {renderInlineFormatting(headingText)}
          </h3>
        );
      } else {
        flushList(lineIdx);
        if (trimmed.length > 0) {
          elements.push(
            <p key={lineIdx} className="leading-relaxed">
              {renderInlineFormatting(trimmed)}
            </p>
          );
        }
      }
    });
    flushList(lines.length);

    return (
      <div key={blockIdx} className="space-y-1.5">
        {elements}
      </div>
    );
  });
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isError = message.role === 'error';

  return (
    <div
      className={`animate-message-in flex w-full gap-3 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && (
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
            isError
              ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              : 'brand-gradient border-white/20 text-white'
          }`}
        >
          {isError ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
        </div>
      )}

      <div
        className={`max-w-[90%] sm:max-w-[78%] min-w-0 break-words rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-[13.5px] sm:text-sm ${
          isUser
            ? 'brand-gradient text-white shadow-[0_6px_22px_rgba(86,59,255,0.28)]'
            : isError
              ? 'border border-amber-500/35 bg-amber-500/10 text-amber-100'
              : 'border border-[#22294B] bg-[#0C1025] text-[#D7DCF5]'
        }`}
      >
        <div className="space-y-2">{renderMarkdown(message.content)}</div>

        {message.toolsUsed && message.toolsUsed.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#22294B] pt-2.5">
            <Wrench className="h-3 w-3 text-[#A4AAC7]" />
            {message.toolsUsed.map((tool) => (
              <span
                key={tool}
                className="rounded-md border border-[#22294B] bg-[#08091B] px-1.5 py-0.5 font-mono text-[10px] text-[#9C88FF]"
              >
                {tool}
              </span>
            ))}
          </div>
        )}

        {message.sources && message.sources.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {message.sources.map((src, i) =>
              src.url ? (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#22294B] bg-[#10152D] px-2.5 py-0.5 text-[11px] text-[#A4AAC7] hover:border-[#386BFF]/60 hover:text-[#F5F6FF] transition-colors"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ) : (
                <span
                  key={i}
                  className="inline-flex items-center rounded-full border border-[#22294B] bg-[#10152D] px-2.5 py-0.5 text-[11px] text-[#A4AAC7]"
                >
                  {src.label}
                </span>
              )
            )}
          </div>
        )}

        <div
          className={`mt-1.5 flex items-center gap-2 text-[10px] ${
            isUser ? 'text-white/75 justify-end' : 'text-[#7C83A6]'
          }`}
        >
          <span>{message.timestamp}</span>
          {message.model && <span>· {message.model}</span>}
        </div>
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#22294B] bg-[#10152D] text-[#A4AAC7]">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
