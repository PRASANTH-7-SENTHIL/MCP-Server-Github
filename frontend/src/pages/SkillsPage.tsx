import {
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Database,
  Layout,
  Server,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/knowledgeData';

const CATEGORY_ICONS: Record<string, typeof Code2> = {
  programming: Code2,
  frontend: Layout,
  backend: Server,
  cloud_and_devops: Cloud,
  database: Database,
  ai: BrainCircuit,
  hardware_and_iot: Cpu,
};

export function SkillsPage() {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-5 animate-message-in">
        <p className="rounded-xl border border-[#22294B] bg-[#0C1025] px-4 py-3 text-xs text-[#A4AAC7]">
          Skills listed below mirror <code className="font-mono text-[#D7DCF5]">knowledge/skills.json</code>.
          Only publish skills that can be confidently demonstrated.
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SKILL_CATEGORIES.map((group) => {
            const Icon = CATEGORY_ICONS[group.key] ?? Code2;
            return (
              <section
                key={group.key}
                className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 transition-colors hover:border-[#563BFF]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#563BFF]/35 bg-[#563BFF]/15 text-[#9C88FF]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="text-sm font-semibold text-[#F5F6FF]">
                      {group.label}
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#7C83A6]">
                    {group.skills.length}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#22294B] bg-[#10152D] px-2.5 py-1 text-xs text-[#E4E7FF]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
