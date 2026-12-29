import { Award, Presentation, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/knowledgeData';

export function AchievementsPage() {
  const awards = ACHIEVEMENTS.filter((a) => a.category === 'award');
  const participations = ACHIEVEMENTS.filter((a) => a.category === 'participation');
  const activities = ACHIEVEMENTS.filter((a) => a.category === 'activity');

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6 animate-message-in">
        {/* Awards */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F5F6FF]">
            <Trophy className="h-4 w-4 text-rose-400" />
            Awards & Prizes
          </h2>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {awards.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-4 space-y-2 transition-colors hover:border-rose-500/40"
              >
                <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-300">
                  {item.year}
                </span>
                <h3 className="text-sm font-semibold text-[#F5F6FF]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#A4AAC7]">{item.event}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Participations & Activities */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F5F6FF]">
              <Award className="h-4 w-4 text-amber-400" />
              Hackathon Participations
            </h2>
            <div className="space-y-2.5">
              {participations.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-[#22294B] bg-[#08091B] px-3.5 py-2.5 text-xs"
                >
                  <span className="text-[#E4E7FF]">{item.event}</span>
                  <span className="text-[#7C83A6]">{item.year}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F5F6FF]">
              <Presentation className="h-4 w-4 text-[#7C8CFF]" />
              Academic Activities
            </h2>
            <div className="space-y-2.5">
              {activities.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-[#22294B] bg-[#08091B] px-3.5 py-2.5 text-xs"
                >
                  <span className="text-[#E4E7FF]">{item.title}</span>
                  <span className="rounded-full border border-[#563BFF]/35 bg-[#563BFF]/15 px-2 py-0.5 font-semibold text-[#A99BFF]">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
