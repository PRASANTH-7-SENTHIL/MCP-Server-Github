import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Sparkles } from 'lucide-react';
import type { GeminiModelOption } from '../types/dashboard';

interface ModelSelectorProps {
  models: GeminiModelOption[];
  selectedModel: string;
  onSelect: (modelId: string) => void;
}

export function ModelSelector({
  models,
  selectedModel,
  onSelect,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = models.find((m) => m.id === selectedModel) ?? models[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#22294B] bg-[#10152D] px-2.5 py-1.5 text-xs font-medium text-[#F5F6FF] transition-colors hover:border-[#386BFF]/60"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#7C8CFF]" />
        <span className="max-w-[100px] sm:max-w-[140px] truncate">{current.label}</span>
        <ChevronDown className="h-3.5 w-3.5 text-[#A4AAC7]" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute bottom-10 right-0 z-40 w-52 rounded-xl border border-[#22294B] bg-[#0C1025] p-1.5 shadow-2xl"
        >
          <p className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#A4AAC7]">
            Gemini Model (Backend)
          </p>
          {models.map((model) => {
            const active = model.id === selectedModel;
            return (
              <button
                key={model.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onSelect(model.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                  active
                    ? 'bg-[#563BFF]/20 text-white'
                    : 'text-[#A4AAC7] hover:bg-[#10152D] hover:text-[#F5F6FF]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{model.label}</span>
                  {model.badge && (
                    <span className="rounded bg-[#22294B] px-1.5 py-0.5 text-[10px] text-[#A4AAC7]">
                      {model.badge}
                    </span>
                  )}
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[#20C997]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
