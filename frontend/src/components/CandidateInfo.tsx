import {
  ChevronRight,
  Calendar,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  MapPin,
  X,
} from 'lucide-react';
import { CANDIDATE_PROFILE } from '../data/knowledgeData';
import profileImage from '../assets/prasanth-profile.png';

interface CandidateInfoProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function CandidateInfo({
  isOpenMobile,
  onCloseMobile,
}: CandidateInfoProps) {
  const panelContent = (isDrawer: boolean) => (
    <aside
      className={`flex h-full flex-col bg-[#08091B] border-l border-[#22294B] overflow-y-auto ${
        isDrawer ? 'w-[85vw] max-w-[300px]' : 'w-[290px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#22294B]/60 px-5 py-5">
        <h2 className="text-sm font-semibold text-[#F5F6FF]">Candidate Info</h2>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={isDrawer ? 'Close candidate panel' : 'Candidate panel info'}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#22294B] bg-[#10152D] text-[#A4AAC7] hover:text-[#F5F6FF] transition-colors"
        >
          {isDrawer ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-6 p-5">
        {/* Profile Summary Card */}
        <section className="flex flex-col items-center text-center">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#563BFF] via-[#386BFF] to-[#20C997] p-[2.5px] shadow-[0_0_28px_rgba(86,59,255,0.3)]">
            <img
              src={profileImage}
              alt={CANDIDATE_PROFILE.displayName}
              className="h-full w-full rounded-full object-cover object-top bg-[#10152D]"
            />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-[#F5F6FF]">
            {CANDIDATE_PROFILE.displayName}
          </h3>

          <span className="mt-1.5 inline-flex items-center rounded-full border border-[#563BFF]/40 bg-[#563BFF]/15 px-3 py-0.5 text-[11px] font-medium text-[#A99BFF]">
            {CANDIDATE_PROFILE.roleBadge}
          </span>

          <div className="mt-5 w-full space-y-2.5 text-left text-xs text-[#A4AAC7]">
            <div className="flex items-start gap-2.5">
              <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C8CFF]" />
              <span>{CANDIDATE_PROFILE.degreeShort}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C8CFF]" />
              <span>{CANDIDATE_PROFILE.academicPeriod}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C8CFF]" />
              <span>{CANDIDATE_PROFILE.institution}</span>
            </div>
          </div>

          {/* Social Links */}
          <div className="mt-5 flex items-center justify-center gap-3">
            {CANDIDATE_PROFILE.githubUrl ? (
              <a
                href={CANDIDATE_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22294B] bg-[#10152D] text-[#F5F6FF] transition-all hover:border-[#386BFF]/70 hover:bg-[#171E3E]"
              >
                <Github className="h-4 w-4" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="GitHub URL not configured yet"
                aria-label="GitHub profile not configured"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22294B] bg-[#10152D]/60 text-[#6D759B] cursor-not-allowed"
              >
                <Github className="h-4 w-4" />
              </button>
            )}

            {CANDIDATE_PROFILE.linkedinUrl ? (
              <a
                href={CANDIDATE_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22294B] bg-[#10152D] text-[#F5F6FF] transition-all hover:border-[#386BFF]/70 hover:bg-[#171E3E]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="LinkedIn URL not configured yet"
                aria-label="LinkedIn profile not configured"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22294B] bg-[#10152D]/60 text-[#6D759B] cursor-not-allowed"
              >
                <Linkedin className="h-4 w-4" />
              </button>
            )}

            <a
              href={CANDIDATE_PROFILE.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Portfolio website"
              title={CANDIDATE_PROFILE.portfolioUrl}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22294B] bg-[#10152D] text-[#F5F6FF] transition-all hover:border-[#386BFF]/70 hover:bg-[#171E3E]"
            >
              <Globe className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Right Panel */}
      <div className="hidden xl:flex h-full shrink-0">{panelContent(false)}</div>

      {/* Tablet / Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <button
            type="button"
            aria-label="Dismiss candidate panel overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="relative z-10 h-full">{panelContent(true)}</div>
        </div>
      )}
    </>
  );
}
