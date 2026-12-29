import { API_BASE_URL } from './apiConfig';

export interface GitHubProfileData {
  username: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  avatar_url: string | null;
  profile_url: string;
}

export interface GitHubRepoSummary {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  homepage: string | null;
  updated_at: string | null;
  fork: boolean;
}

export interface GitHubReposResponse {
  data: {
    username: string;
    query: string | null;
    total_count: number;
    repositories: GitHubRepoSummary[];
  };
  transport: string;
}

export interface GitHubReadmeResponse {
  data: {
    repo: string;
    path: string;
    html_url: string | null;
    truncated: boolean;
    content: string;
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    let detail = `GitHub request failed (HTTP ${response.status})`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // ignore parse error
    }
    throw new Error(detail);
  }
  return (await response.json()) as T;
}

export async function fetchGitHubProfile(): Promise<{
  data: GitHubProfileData;
  transport: string;
}> {
  return fetchJson(`${API_BASE_URL}/api/github/profile`);
}

export async function fetchGitHubRepos(
  query = '',
  limit = 24
): Promise<GitHubReposResponse> {
  const params = new URLSearchParams();
  if (query.trim()) params.set('query', query.trim());
  params.set('limit', String(limit));
  return fetchJson(`${API_BASE_URL}/api/github/repos?${params.toString()}`);
}

export async function fetchGitHubReadme(
  repoName: string
): Promise<GitHubReadmeResponse> {
  return fetchJson(
    `${API_BASE_URL}/api/github/repos/${encodeURIComponent(repoName)}/readme`
  );
}
