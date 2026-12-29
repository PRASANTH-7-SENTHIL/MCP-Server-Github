import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { NavPage } from '../types/dashboard';
import { CANDIDATE_PROFILE } from '../data/knowledgeData';
import profileImage from '../assets/prasanth-profile.png';

interface HeaderProps {
  activePage: NavPage;
  onNewChat: () => void;
  onClearChat: () => void;
  onRefreshHealth: () => void;
  onOpenMobileMenu: () => void;
  onToggleRightPanel: () => void;
  hasMessages: boolean;
}

const PAGE_TITLES: Record<NavPage, { title: string; subtitle: string }> = {
  chat: {
    title: 'AI Recruiter Assistant',
    subtitle: "Ask anything about Prasanth's profile, projects, skills, experience and more.",
  },
  profile: {
    title: 'Candidate Profile',
    subtitle: 'Verified overview, education, career interests, and public links.',
  },
  projects: {
    title: 'Projects Portfolio',
    subtitle: 'Software and hardware projects with technologies and current status.',
  },
  skills: {
    title: 'Technical Skills',
    subtitle: 'Structured capabilities across programming, web, backend, cloud, AI, and IoT.',
  },
  experience: {
    title: 'Experience & Leadership',
    subtitle: 'Industrial internship, campus leadership, and entrepreneurial roles.',
  },
  achievements: {
    title: 'Achievements & Recognition',
    subtitle: 'Awards, hackathon participations, paper presentations, and expos.',
  },
  github: {
    title: 'GitHub Integration',
    subtitle: 'Public profile and repository access powered by the centralized MCP server.',
  },
};

export function Header({
  activePage,
  onNewChat,
  onClearChat,
  onRefreshHealth,
  onOpenMobileMenu,
  onToggleRightPanel,
  hasMessages,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const info = PAGE_TITLES[activePage];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 sm:gap-3 border-b border-[#22294B] bg-[#08091B]/70 px-3 py-2.5 sm:px-6 sm:py-3.5 backdrop-blur-md">
      {/* Left: Mobile Menu + Brand Badge + Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#22294B] bg-[#0C1025] text-[#A4AAC7] hover:text-[#F5F6FF] transition-colors"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="brand-gradient hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-[0_0_24px_rgba(86,59,255,0.45)]">
          <Sparkles className="h-5 w-5 text-white" />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-base sm:text-lg font-semibold tracking-tight text-[#F5F6FF]">
            {info.title}
          </h1>
          <p className="truncate text-xs text-[#A4AAC7] hidden sm:block">
            {info.subtitle}
          </p>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {activePage === 'chat' && (
          <button
            type="button"
            onClick={onNewChat}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#22294B] bg-[#10152D] px-3 py-2 text-xs font-medium text-[#F5F6FF] transition-all hover:border-[#386BFF]/60 hover:bg-[#151C3B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleRightPanel}
          aria-label="Open candidate info"
          title="Candidate info"
          className="flex xl:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full p-[1.5px] bg-gradient-to-br from-[#563BFF] via-[#386BFF] to-[#20C997] transition-transform hover:scale-105 active:scale-95"
        >
          <img
            src={profileImage}
            alt={CANDIDATE_PROFILE.displayName}
            className="h-full w-full rounded-full object-cover object-top bg-[#10152D]"
          />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More options"
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#22294B] bg-[#10152D] text-[#A4AAC7] transition-colors hover:border-[#386BFF]/60 hover:text-[#F5F6FF]"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-11 z-40 w-52 rounded-xl border border-[#22294B] bg-[#0C1025] p-1.5 shadow-2xl">
              <button
                type="button"
                onClick={() => {
                  onRefreshHealth();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#F5F6FF] hover:bg-[#10152D] transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#A4AAC7]" />
                Check MCP / API Status
              </button>
              <button
                type="button"
                disabled={!hasMessages}
                onClick={() => {
                  onClearChat();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Conversation
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
