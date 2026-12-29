import { Sparkles } from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../data/knowledgeData';
import { SuggestedQuestionCard } from './SuggestedQuestionCard';

interface WelcomeScreenProps {
  onSelectQuestion: (prompt: string) => void;
  disabled?: boolean;
}

export function WelcomeScreen({
  onSelectQuestion,
  disabled,
}: WelcomeScreenProps) {
  return (
    <div className="welcome-radial-glow flex flex-1 flex-col items-center justify-start sm:justify-center overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full max-w-4xl flex flex-col items-center text-center my-auto">
        {/* Glowing Orb Icon */}
        <div className="brand-gradient orb-glow animate-pulse-soft mb-6 sm:mb-9 flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-full border border-white/25">
          <Sparkles className="h-7 w-7 sm:h-10 sm:w-10 text-white" strokeWidth={1.75} />
        </div>

        {/* Main Greeting */}
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F5F6FF]">
          How can I help{' '}
          <span className="brand-gradient-text">you today?</span>
        </h2>

        <p className="mt-2.5 sm:mt-3 max-w-xl text-xs sm:text-[15px] leading-relaxed text-[#A4AAC7]">
          I can answer questions about Prasanth&apos;s background, technical skills,
          projects, experience, achievements and GitHub repositories.
        </p>

        {/* Suggested Question Card */}
        <div className="mt-7 sm:mt-9 w-full max-w-sm">
          {SUGGESTED_QUESTIONS.map((q) => (
            <SuggestedQuestionCard
              key={q.id}
              question={q}
              onSelect={onSelectQuestion}
              disabled={disabled}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
