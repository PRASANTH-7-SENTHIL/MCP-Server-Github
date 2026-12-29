import type { MCPToolDefinition } from '../types/dashboard';

export const MCP_TOOLS: MCPToolDefinition[] = [
  {
    name: 'get_profile',
    category: 'candidate',
    description:
      'Retrieve candidate profile summary, headline, current academic status, career interests, and public links.',
    inputSchema: {},
    accentColor: 'blue',
    featured: true,
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_skills',
    category: 'candidate',
    description:
      'Retrieve technical skills organized by category (Programming, Frontend, Backend, Cloud/DevOps, Database, AI, IoT).',
    inputSchema: {
      category: {
        type: 'string',
        description: 'Optional skill category filter (e.g., programming, backend, ai, cloud_and_devops).',
        required: false,
      },
    },
    accentColor: 'purple',
    featured: true,
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_projects',
    category: 'candidate',
    description:
      'Retrieve documented software and hardware projects including status, tech stack, and live links.',
    inputSchema: {
      status: {
        type: 'string',
        description: 'Optional filter by project status (in_development, completed, verification_needed).',
        required: false,
      },
    },
    accentColor: 'emerald',
    featured: true,
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'search_github_repositories',
    category: 'github',
    description:
      'Search public GitHub repositories for the configured candidate account by keyword or language.',
    inputSchema: {
      query: {
        type: 'string',
        description: 'Keyword to match repository names, descriptions, or topics.',
        required: true,
      },
      limit: {
        type: 'integer',
        description: 'Maximum number of repositories to return.',
        required: false,
        default: 10,
      },
    },
    accentColor: 'slate',
    featured: true,
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_github_readme',
    category: 'github',
    description: 'Retrieve README markdown documentation from a public GitHub repository.',
    inputSchema: {
      repo_name: {
        type: 'string',
        description: 'Public repository name owned by the configured GitHub user.',
        required: true,
      },
    },
    accentColor: 'amber',
    featured: true,
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_education',
    category: 'candidate',
    description: 'Retrieve academic background, degree, institution, and period details.',
    inputSchema: {},
    accentColor: 'blue',
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_experience',
    category: 'candidate',
    description: 'Retrieve internships, leadership roles, and entrepreneurship experience.',
    inputSchema: {},
    accentColor: 'amber',
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_achievements',
    category: 'candidate',
    description: 'Retrieve awards, hackathon participations, paper presentations, and expos.',
    inputSchema: {},
    accentColor: 'rose',
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'search_knowledge',
    category: 'candidate',
    description: 'Search across the centralized candidate knowledge base using keywords.',
    inputSchema: {
      query: {
        type: 'string',
        description: 'Search keyword or phrase.',
        required: true,
      },
    },
    accentColor: 'purple',
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_github_repository',
    category: 'github',
    description: 'Retrieve metadata for a specific public GitHub repository (stars, language, topics, URL).',
    inputSchema: {
      repo_name: {
        type: 'string',
        description: 'Public repository name.',
        required: true,
      },
    },
    accentColor: 'slate',
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_github_profile',
    category: 'github',
    description: 'Retrieve public GitHub profile details for the configured username.',
    inputSchema: {},
    accentColor: 'slate',
    executionStatus: 'pending_phase_2',
  },
  {
    name: 'get_github_file',
    category: 'github',
    description: 'Retrieve read-only contents of a selected file from a public GitHub repository.',
    inputSchema: {
      repo_name: {
        type: 'string',
        description: 'Public repository name.',
        required: true,
      },
      file_path: {
        type: 'string',
        description: 'Relative path to the file inside the repository.',
        required: true,
      },
    },
    accentColor: 'emerald',
    executionStatus: 'pending_phase_2',
  },
];
