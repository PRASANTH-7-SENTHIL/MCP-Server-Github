import {
  ChevronRight,
  Code2,
  FileText,
  FolderGit2,
  Github,
  User,
} from 'lucide-react';
import type { MCPToolDefinition } from '../types/dashboard';

interface MCPToolsPanelProps {
  tools: MCPToolDefinition[];
  onSelectTool: (tool: MCPToolDefinition) => void;
}

const ACCENT_STYLES: Record<MCPToolDefinition['accentColor'], string> = {
  blue: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
  purple: 'bg-violet-500/15 text-violet-400 border-violet-500/25',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
  slate: 'bg-slate-400/15 text-slate-200 border-slate-400/25',
};

function getToolIcon(name: string) {
  if (name === 'get_profile' || name === 'get_education') return User;
  if (name === 'get_skills' || name === 'search_knowledge') return Code2;
  if (name === 'get_projects' || name === 'get_github_file') return FolderGit2;
  if (name.includes('readme')) return FileText;
  return Github;
}

export function MCPToolsPanel({
  tools,
  onSelectTool,
}: MCPToolsPanelProps) {
  const featuredTools = tools.filter((t) => t.featured).slice(0, 5);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold text-[#F5F6FF]">
          MCP Tools Available
        </h3>
        <span className="inline-flex min-w-[28px] items-center justify-center rounded-full bg-[#20C997]/15 border border-[#20C997]/30 px-2 py-0.5 text-[11px] font-semibold text-[#20C997]">
          {tools.length}
        </span>
      </div>

      <div className="space-y-2">
        {featuredTools.map((tool) => {
          const Icon = getToolIcon(tool.name);
          return (
            <button
              key={tool.name}
              type="button"
              onClick={() => onSelectTool(tool)}
              className="group flex w-full items-center justify-between gap-2.5 rounded-xl border border-[#22294B] bg-[#0C1025] px-2.5 py-2 text-left transition-all duration-200 hover:border-[#563BFF]/60 hover:bg-[#10152D]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${ACCENT_STYLES[tool.accentColor]}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <span className="truncate font-mono text-[11.5px] text-[#E4E7FF] group-hover:text-white">
                  {tool.name}
                </span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#6D759B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F5F6FF]" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
