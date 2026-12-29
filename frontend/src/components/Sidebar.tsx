import {
  Award,
  Briefcase,
  ChevronDown,
  Code2,
  FolderGit2,
  Github,
  Layers,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  X,
} from 'lucide-react';
import type { NavPage } from '../types/dashboard';
import { CANDIDATE_PROFILE } from '../data/knowledgeData';
import profileImage from '../assets/prasanth-profile.png';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  icon: typeof MessageSquare;
}> = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'github', label: 'GitHub', icon: Github },
];

export function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <aside
        className={`flex h-full flex-col bg-[#08091B] border-r border-[#22294B] transition-all duration-300 select-none ${
          isMobile
            ? 'w-[85vw] max-w-[270px]'
            : isCollapsed
              ? 'w-[76px]'
              : 'w-[248px]'
        }`}
      >
        {/* Top Branding */}
        <div
          className={`flex items-center border-b border-[#22294B]/60 px-4 py-5 ${
            isCollapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="brand-gradient btn-glow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Layers className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold tracking-tight text-[#F5F6FF]">
                  MCP for GitHub
                </p>
                <p className="truncate text-[11px] text-[#A4AAC7]">
                  AI Recruiter Assistant
                </p>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#A4AAC7] hover:bg-[#10152D] hover:text-[#F5F6FF] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-lg p-1.5 text-[#A4AAC7] hover:bg-[#10152D] hover:text-[#F5F6FF] transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCollapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="rounded-lg p-2 text-[#A4AAC7] hover:bg-[#10152D] hover:text-[#F5F6FF] transition-colors"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                title={isCollapsed ? label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center rounded-xl text-sm font-medium transition-all duration-200 ${
                  isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'brand-gradient btn-glow text-white'
                    : 'text-[#A4AAC7] hover:bg-[#10152D] hover:text-[#F5F6FF]'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                    isActive ? 'text-white' : 'text-[#8C93B8] group-hover:text-[#F5F6FF]'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom Candidate Profile Pill */}
        <div className="border-t border-[#22294B]/60 p-3">
          <button
            type="button"
            onClick={() => handleSelect('profile')}
            title="View candidate profile"
            className={`flex w-full items-center rounded-xl border border-[#22294B] bg-[#0C1025] p-2.5 transition-colors hover:border-[#386BFF]/60 hover:bg-[#10152D] ${
              isCollapsed ? 'justify-center' : 'justify-between gap-2.5'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={profileImage}
                alt={CANDIDATE_PROFILE.displayName}
                className="h-9 w-9 shrink-0 rounded-full object-cover object-top ring-2 ring-[#563BFF]/50"
              />
              {!isCollapsed && (
                <div className="text-left min-w-0">
                  <p className="truncate text-[13px] font-medium text-[#F5F6FF]">
                    {CANDIDATE_PROFILE.displayName}
                  </p>
                  <p className="truncate text-[11px] text-[#A4AAC7]">
                    {CANDIDATE_PROFILE.roleBadge}
                  </p>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <ChevronDown className="h-4 w-4 shrink-0 text-[#A4AAC7]" />
            )}
          </button>
        </div>
      </aside>
    );
  };

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <div className="hidden md:flex h-full shrink-0">{sidebarContent(false)}</div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            aria-label="Dismiss menu overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="relative z-10 h-full">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}
