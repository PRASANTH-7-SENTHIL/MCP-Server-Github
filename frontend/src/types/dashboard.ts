export type NavPage =
  | 'chat'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'achievements'
  | 'github';

export type MCPConnectionState = 'connected' | 'connecting' | 'disconnected' | 'error';

export type MCPToolCategory = 'candidate' | 'github';

export interface MCPToolInputField {
  type: string;
  description: string;
  required?: boolean;
  default?: string | number | boolean;
}

export interface MCPToolDefinition {
  name: string;
  category: MCPToolCategory;
  description: string;
  inputSchema: Record<string, MCPToolInputField>;
  accentColor: 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'slate';
  featured?: boolean;
  executionStatus: 'pending_phase_2' | 'ready' | 'error';
}

export interface ChatSource {
  label: string;
  type: 'knowledge' | 'github' | 'mcp';
  url?: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant' | 'error';
  content: string;
  timestamp: string;
  sources?: ChatSource[];
  toolsUsed?: string[];
  model?: string;
}

export interface CandidateProfileData {
  dataStatus: string;
  name: string;
  displayName: string;
  roleBadge: string;
  headline: string;
  degreeShort: string;
  degreeFull: string;
  institution: string;
  academicPeriod: string;
  cgpa: string;
  currentStatus: string;
  careerInterests: string[];
  summary: string;
  portfolioUrl: string;
  githubUsername: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  email: string | null;
  verificationNotes: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  type: string;
  status: 'in_development' | 'completed' | 'planned' | 'verification_needed';
  summary: string;
  technologies: string[];
  features?: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  verificationNotes: string[];
}

export interface SkillCategoryGroup {
  key: string;
  label: string;
  skills: string[];
}

export interface ExperienceItem {
  organization: string;
  role: string;
  period: string;
  type: 'internship' | 'leadership' | 'entrepreneurship';
  areasExposed?: string[];
  responsibilities: string | null;
  verificationNote?: string;
}

export interface AchievementItem {
  title: string;
  event: string;
  year: string;
  category: 'award' | 'participation' | 'activity';
  count?: number;
  verificationNote?: string;
}

export interface SuggestedQuestion {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  icon: 'user' | 'code' | 'folder' | 'briefcase' | 'trophy' | 'github';
  accent: 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'slate';
}

export interface GeminiModelOption {
  id: string;
  label: string;
  badge?: string;
}
