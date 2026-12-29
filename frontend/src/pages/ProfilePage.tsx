import {
  Calendar,
  ExternalLink,
  GraduationCap,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { CANDIDATE_PROFILE } from '../data/knowledgeData';
import profileImage from '../assets/prasanth-profile.png';

export function ProfilePage() {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-5 animate-message-in">
        {/* Hero Card */}
        <section className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#563BFF] via-[#386BFF] to-[#20C997] p-[2.5px]">
              <img
                src={profileImage}
                alt={CANDIDATE_PROFILE.name}
                className="h-full w-full rounded-full object-cover object-top bg-[#10152D]"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold text-[#F5F6FF]">
                  {CANDIDATE_PROFILE.name}
                </h2>
                <span className="rounded-full border border-[#563BFF]/40 bg-[#563BFF]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#A99BFF]">
                  {CANDIDATE_PROFILE.currentStatus}
                </span>
              </div>
              <p className="text-sm text-[#A4AAC7]">{CANDIDATE_PROFILE.headline}</p>
              <a
                href={CANDIDATE_PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[#7C8CFF] hover:text-[#9FA8FF]"
              >
                <span>{CANDIDATE_PROFILE.portfolioUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#D7DCF5]">
            {CANDIDATE_PROFILE.summary}
          </p>
        </section>

        {/* Education & Interests */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F6FF]">Education</h3>
            <div className="space-y-2.5 text-xs text-[#A4AAC7]">
              <div className="flex items-start gap-2.5">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#7C8CFF]" />
                <span className="text-[#E4E7FF] font-medium">
                  {CANDIDATE_PROFILE.degreeFull}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7C8CFF]" />
                <span>{CANDIDATE_PROFILE.institution}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#7C8CFF]" />
                <span>{CANDIDATE_PROFILE.academicPeriod}</span>
              </div>
              <div className="pt-1">
                <span className="inline-flex items-center rounded-lg border border-[#20C997]/30 bg-[#20C997]/15 px-2.5 py-1 text-xs font-semibold text-[#20C997]">
                  CGPA: {CANDIDATE_PROFILE.cgpa}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5F6FF]">
              <Sparkles className="h-4 w-4 text-[#7C8CFF]" />
              Career Interests
            </h3>
            <div className="flex flex-wrap gap-2">
              {CANDIDATE_PROFILE.careerInterests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-xl border border-[#563BFF]/35 bg-[#563BFF]/10 px-3 py-1.5 text-xs font-medium text-[#D7DCF5]"
                >
                  {interest}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
