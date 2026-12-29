import {
  Briefcase,
  Code2,
  FolderGit2,
  Github,
  Trophy,
  User,
} from 'lucide-react';
import type { SuggestedQuestion } from '../types/dashboard';

interface SuggestedQuestionCardProps {
  question: SuggestedQuestion;
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

const ICON_MAP = {
  user: User,
  code: Code2,
  folder: FolderGit2,
  briefcase: Briefcase,
  trophy: Trophy,
  github: Github,
};

const ACCENT_MAP: Record<SuggestedQuestion['accent'], string> = {
  blue: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
  purple: 'bg-violet-500/15 text-violet-400 border-violet-500/25',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
  slate: 'bg-slate-400/15 text-slate-200 border-slate-400/25',
};

export function SuggestedQuestionCard({
  question,
  onSelect,
  disabled,
}: SuggestedQuestionCardProps) {
  const Icon = ICON_MAP[question.icon];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(question.prompt)}
      className="group flex w-full items-start gap-3.5 rounded-2xl border border-[#22294B] bg-[#0C1025]/85 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#563BFF]/70 hover:bg-[#10152D] hover:shadow-[0_8px_28px_rgba(86,59,255,0.16)] disabled:opacity-60 disabled:pointer-events-none"
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${ACCENT_MAP[question.accent]}`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#F5F6FF] leading-snug group-hover:text-white">
          {question.title}
        </p>
        <p className="mt-1 text-[11.5px] text-[#A4AAC7] leading-snug">
          {question.subtitle}
        </p>
      </div>
    </button>
  );
}
