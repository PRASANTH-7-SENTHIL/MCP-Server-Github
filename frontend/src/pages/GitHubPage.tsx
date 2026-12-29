import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  FileText,
  GitFork,
  Github,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import {
  fetchGitHubProfile,
  fetchGitHubReadme,
  fetchGitHubRepos,
  type GitHubProfileData,
  type GitHubRepoSummary,
} from '../services/githubService';

const README_SANITIZE_SCHEMA = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    h1: [...(defaultSchema.attributes?.h1 || []), 'align'],
    h2: [...(defaultSchema.attributes?.h2 || []), 'align'],
    h3: [...(defaultSchema.attributes?.h3 || []), 'align'],
    p: [...(defaultSchema.attributes?.p || []), 'align'],
    div: [...(defaultSchema.attributes?.div || []), 'align'],
    img: [
      ...(defaultSchema.attributes?.img || []),
      'src',
      'alt',
      'align',
      'width',
      'height',
    ],
  },
};

export function GitHubPage() {
  const [profile, setProfile] = useState<GitHubProfileData | null>(null);
  const [repos, setRepos] = useState<GitHubRepoSummary[]>([]);
  const [transport, setTransport] = useState<string>('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [readmeModal, setReadmeModal] = useState<{
    repo: string;
    content: string;
    url: string | null;
    truncated: boolean;
    loading: boolean;
    error: string | null;
  } | null>(null);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profRes, reposRes] = await Promise.all([
        fetchGitHubProfile(),
        fetchGitHubRepos('', 24),
      ]);
      setProfile(profRes.data);
      setRepos(reposRes.data.repositories);
      setTransport(profRes.transport);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load GitHub data from the MCP server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearching(true);
    setError(null);
    try {
      const res = await fetchGitHubRepos(query, 24);
      setRepos(res.data.repositories);
      setTransport(res.transport);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Repository search failed.'
      );
    } finally {
      setSearching(false);
    }
  };

  const openReadme = async (repoName: string) => {
    setReadmeModal({
      repo: repoName,
      content: '',
      url: null,
      truncated: false,
      loading: true,
      error: null,
    });
    try {
      const res = await fetchGitHubReadme(repoName);
      setReadmeModal({
        repo: repoName,
        content: res.data.content || '(Empty README)',
        url: res.data.html_url,
        truncated: res.data.truncated,
        loading: false,
        error: null,
      });
    } catch (err) {
      setReadmeModal({
        repo: repoName,
        content: '',
        url: null,
        truncated: false,
        loading: false,
        error:
          err instanceof Error
            ? err.message
            : 'No README available for this repository.',
      });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-5 animate-message-in">
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadInitial()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium hover:bg-amber-500/25"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        {/* Profile Card */}
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl border border-[#22294B] bg-[#0C1025]" />
        ) : (
          profile && (
            <section className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.username}
                      className="h-16 w-16 shrink-0 rounded-full border-2 border-[#563BFF]/50 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#22294B] bg-[#10152D]">
                      <Github className="h-7 w-7 text-[#F5F6FF]" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base sm:text-lg font-semibold text-[#F5F6FF]">
                        {profile.name || profile.username}
                      </h2>
                      <span className="rounded-full border border-[#20C997]/30 bg-[#20C997]/15 px-2 py-0.5 text-[10px] font-medium text-[#20C997]">
                        Live via MCP ({transport})
                      </span>
                    </div>
                    <p className="font-mono text-xs text-[#7C8CFF]">
                      @{profile.username}
                    </p>
                    {profile.bio && (
                      <p className="text-xs text-[#A4AAC7] line-clamp-2">
                        {profile.bio}
                      </p>
                    )}
                  </div>
                </div>

                <a
                  href={profile.profile_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#22294B] bg-[#10152D] px-3.5 py-2 text-xs font-medium text-[#F5F6FF] hover:border-[#386BFF]/60 transition-colors"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>Open Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#22294B] pt-3.5 text-xs text-[#A4AAC7]">
                <span>
                  <strong className="text-[#F5F6FF]">
                    {profile.public_repos}
                  </strong>{' '}
                  public repositories
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#7C8CFF]" />
                  <strong className="text-[#F5F6FF]">
                    {profile.followers}
                  </strong>{' '}
                  followers ·{' '}
                  <strong className="text-[#F5F6FF]">
                    {profile.following}
                  </strong>{' '}
                  following
                </span>
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#7C8CFF]" />
                    {profile.location}
                  </span>
                )}
              </div>
            </section>
          )
        )}

        {/* Search Bar */}
        <form onSubmit={(e) => void handleSearch(e)} className="flex gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#22294B] bg-[#0C1025] px-3.5 py-2 focus-within:border-[#563BFF]/60">
            <Search className="h-4 w-4 shrink-0 text-[#7C83A6]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search public repositories via MCP (e.g., python, ai, aws)..."
              className="w-full bg-transparent text-xs sm:text-sm text-[#F5F6FF] placeholder-[#7C83A6] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="brand-gradient btn-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-white disabled:opacity-60"
          >
            {searching ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              'Search'
            )}
          </button>
        </form>

        {/* Repository Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-2xl border border-[#22294B] bg-[#0C1025]"
              />
            ))}
          </div>
        ) : repos.length === 0 ? (
          <div className="rounded-2xl border border-[#22294B] bg-[#0C1025] p-8 text-center text-xs text-[#A4AAC7]">
            No matching public repositories found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {repos.map((repo) => {
              const isProfileRepo =
                profile?.username &&
                repo.name.toLowerCase() === profile.username.toLowerCase();
              return (
              <article
                key={repo.full_name}
                className={`flex flex-col justify-between rounded-2xl border bg-[#0C1025] p-4 sm:p-5 transition-all hover:border-[#563BFF]/60 hover:bg-[#10152D]/90 ${
                  isProfileRepo ? 'border-[#563BFF]/50' : 'border-[#22294B]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate font-mono text-sm font-semibold text-[#F5F6FF] hover:text-[#9C88FF]"
                      >
                        {repo.name}
                      </a>
                      {isProfileRepo && (
                        <span className="shrink-0 rounded-full border border-[#20C997]/35 bg-[#20C997]/15 px-2 py-0.5 text-[10px] font-medium text-[#20C997]">
                          Pinned
                        </span>
                      )}
                    </div>
                    {repo.language && (
                      <span className="shrink-0 rounded-full border border-[#563BFF]/35 bg-[#563BFF]/15 px-2 py-0.5 text-[10px] font-medium text-[#C3B8FF]">
                        {repo.language}
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#A4AAC7] line-clamp-2">
                    {repo.description || 'No description provided.'}
                  </p>

                  {repo.topics && repo.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {repo.topics.slice(0, 4).map((topic) => (
                        <span
                          key={topic}
                          className="rounded border border-[#22294B] bg-[#08091B] px-1.5 py-0.5 text-[10px] text-[#7C83A6]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#22294B] pt-3 text-[11px] text-[#A4AAC7]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-400" />
                      {repo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3 w-3 text-[#7C8CFF]" />
                      {repo.forks_count}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void openReadme(repo.name)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#22294B] bg-[#08091B] px-2.5 py-1 text-[10.5px] font-medium text-[#D7DCF5] hover:border-[#386BFF]/60 hover:text-white transition-colors"
                    >
                      <FileText className="h-3 w-3" />
                      README
                    </button>
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#22294B] bg-[#10152D] px-2.5 py-1 text-[10.5px] font-medium text-[#F5F6FF] hover:border-[#386BFF]/60 transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Code
                    </a>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </div>

      {/* README Preview Modal */}
      {readmeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close README modal"
            onClick={() => setReadmeModal(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-[#22294B] bg-[#0C1025] shadow-2xl animate-message-in">
            <div className="flex items-center justify-between border-b border-[#22294B] px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate font-mono text-sm font-semibold text-[#F5F6FF]">
                  {readmeModal.repo} / README.md
                </h3>
                {readmeModal.truncated && (
                  <p className="text-[10.5px] text-amber-300">
                    Content truncated safely at server size limit.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {readmeModal.url && (
                  <a
                    href={readmeModal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#22294B] bg-[#10152D] px-2.5 py-1 text-[11px] text-[#7C8CFF] hover:text-white"
                  >
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setReadmeModal(null)}
                  className="rounded-lg p-1.5 text-[#A4AAC7] hover:bg-[#10152D] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-5">
              {readmeModal.loading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#A4AAC7]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading README via MCP...
                </div>
              ) : readmeModal.error ? (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                  {readmeModal.error}
                </p>
              ) : (
                <article className="github-readme">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw, [rehypeSanitize, README_SANITIZE_SCHEMA]]}
                    components={{
                      a: ({ href, children, ...props }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          {...props}
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {readmeModal.content}
                  </ReactMarkdown>
                </article>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
