import { Briefcase, Calendar, Rocket, Users } from 'lucide-react';
import { EXPERIENCE_ITEMS } from '../data/knowledgeData';
import type { ExperienceItem } from '../types/dashboard';

const TYPE_META: Record<
  ExperienceItem['type'],
  { label: string; icon: typeof Briefcase; badge: string }
> = {
  internship: {
    label: 'Internship',
    icon: Briefcase,
    badge: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  },
  leadership: {
    label: 'Leadership',
    icon: Users,
    badge: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  },
  entrepreneurship: {
    label: 'Entrepreneurship',
    icon: Rocket,
    badge: 'border-violet-500/35 bg-violet-500/15 text-violet-300',
  },
};

export function ExperiencePage() {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-4 animate-message-in">
        {EXPERIENCE_ITEMS.map((item, idx) => {
          const meta = TYPE_META[item.type];
          const Icon = meta.icon;
          return (
            <article
              key={`${item.organization}-${idx}`}
              className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 transition-colors hover:border-[#563BFF]/50"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#22294B] bg-[#10152D] text-[#9C88FF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold text-[#F5F6FF]">
                      {item.role}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#A4AAC7]">
                      {item.organization}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${meta.badge}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#7C83A6]">
                <Calendar className="h-3.5 w-3.5 text-[#7C8CFF]" />
                <span>{item.period}</span>
              </div>

              {item.areasExposed && item.areasExposed.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {item.areasExposed.map((area) => (
                    <span
                      key={area}
                      className="rounded-lg border border-[#22294B] bg-[#08091B] px-2.5 py-1 text-[11px] text-[#D7DCF5]"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              )}

              {item.verificationNote && (
                <p className="mt-3.5 rounded-lg border border-[#22294B] bg-[#08091B] px-3 py-2 text-[11px] text-[#7C83A6]">
                  {item.verificationNote}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
