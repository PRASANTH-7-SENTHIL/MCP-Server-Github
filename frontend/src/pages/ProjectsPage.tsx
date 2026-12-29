import { ExternalLink, FolderGit2, Github } from 'lucide-react';
import { PROJECTS } from '../data/knowledgeData';
import type { ProjectItem } from '../types/dashboard';

const STATUS_BADGE: Record<
  ProjectItem['status'],
  { label: string; className: string }
> = {
  in_development: {
    label: 'In Development',
    className: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  },
  completed: {
    label: 'Completed',
    className: 'border-[#20C997]/35 bg-[#20C997]/15 text-[#20C997]',
  },
  planned: {
    label: 'Planned',
    className: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  },
  verification_needed: {
    label: 'Status Pending Verification',
    className: 'border-[#22294B] bg-[#10152D] text-[#A4AAC7]',
  },
};

export function ProjectsPage() {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-5 animate-message-in">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {PROJECTS.map((project) => {
            const status = STATUS_BADGE[project.status];
            return (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 transition-all hover:border-[#563BFF]/60 hover:bg-[#10152D]/90"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                      <FolderGit2 className="h-5 w-5" />
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-[15px] font-semibold text-[#F5F6FF] leading-snug">
                      {project.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#7C8CFF]">
                      {project.type}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-[#A4AAC7]">
                    {project.summary}
                  </p>

                  {project.features && project.features.length > 0 && (
                    <ul className="list-disc space-y-1 pl-4 text-xs text-[#D7DCF5]">
                      {project.features.map((feat, i) => (
                        <li key={i}>{feat}</li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[#22294B] bg-[#08091B] px-2 py-0.5 font-mono text-[10.5px] text-[#D7DCF5]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#22294B] pt-3.5">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#563BFF]/40 bg-[#563BFF]/15 px-3 py-1.5 text-[11px] font-medium text-[#C3B8FF] hover:bg-[#563BFF]/25 transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Live Demo
                    </a>
                  )}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#22294B] bg-[#10152D] px-3 py-1.5 text-[11px] font-medium text-[#F5F6FF] hover:border-[#386BFF]/60 transition-colors"
                    >
                      <Github className="h-3 w-3" />
                      Repository
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#22294B] bg-[#08091B] px-3 py-1.5 text-[11px] text-[#6D759B]">
                      <Github className="h-3 w-3" />
                      Repo URL pending
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
