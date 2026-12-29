import type {
  AchievementItem,
  CandidateProfileData,
  ExperienceItem,
  GeminiModelOption,
  ProjectItem,
  SkillCategoryGroup,
  SuggestedQuestion,
} from '../types/dashboard';

/**
 * Mirrors centralized draft files in /knowledge/*.json for UI preview
 * until Phase 2 (MCP Server) and Phase 3 (FastAPI + Gemini) connect live data.
 */
export const CANDIDATE_PROFILE: CandidateProfileData = {
  dataStatus: 'draft_pending_verification',
  name: 'Prasanth S.',
  displayName: 'Prasanth S',
  roleBadge: 'AI Engineer',
  headline:
    'Final-Year EEE Student | Aspiring AI Engineer, Python & Software Developer, IoT Builder',
  degreeShort: 'B.E. Electrical & Electronics Engg.',
  degreeFull: 'Bachelor of Engineering – Electrical and Electronics Engineering',
  institution: 'Mahendra Engineering College',
  academicPeriod: '2023 – 2027 (Final Year)',
  cgpa: '8.34',
  currentStatus: 'Final-year undergraduate student',
  careerInterests: [
    'AI Engineering',
    'Python Development',
    'Software Engineering',
    'IoT',
  ],
  summary:
    'Final-year Bachelor of Engineering student in Electrical and Electronics Engineering at Mahendra Engineering College (2023–2027) interested in AI Engineering, Python Development, Software Engineering, and IoT.',
  portfolioUrl: 'https://prasanthsenthil.vercel.app',
  githubUsername: 'prasanth-7-senthil',
  githubUrl: 'https://github.com/prasanth-7-senthil',
  linkedinUrl: 'https://www.linkedin.com/in/prasanthsenthil7/',
  email: null,
  verificationNotes: [
    'CGPA is intentionally omitted (pending verified value).',
    'Replace GitHub username and LinkedIn URL placeholders before public release.',
    'Confirm headline and summary wording before publication.',
  ],
};

export const SKILL_CATEGORIES: SkillCategoryGroup[] = [
  {
    key: 'programming',
    label: 'Programming',
    skills: ['Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS'],
  },
  {
    key: 'frontend',
    label: 'Frontend',
    skills: ['React', 'Next.js', 'Vite', 'Tailwind CSS'],
  },
  {
    key: 'backend',
    label: 'Backend',
    skills: ['FastAPI', 'Flask', 'Node.js', 'Express'],
  },
  {
    key: 'cloud_and_devops',
    label: 'Cloud and DevOps',
    skills: [
      'AWS EC2',
      'AWS S3',
      'IAM',
      'CloudWatch',
      'VPC',
      'RDS',
      'Docker',
      'Jenkins',
      'GitHub Actions',
      'Terraform basics',
    ],
  },
  {
    key: 'database',
    label: 'Databases',
    skills: ['Firebase', 'MySQL', 'MongoDB', 'PostgreSQL'],
  },
  {
    key: 'ai',
    label: 'AI and GenAI',
    skills: ['Generative AI', 'RAG', 'Hugging Face', 'Gemini API', 'YOLO'],
  },
  {
    key: 'hardware_and_iot',
    label: 'IoT and Hardware',
    skills: ['ESP32', 'Arduino', 'Sensors', 'LoRa', 'ThingSpeak'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-emergency-response-lora',
    name: 'AI-Intelligent Emergency Response & Ambulance Navigation System Using LoRa',
    type: 'Final-year engineering project',
    status: 'in_development',
    summary:
      'Final-year engineering project combining LoRa communication, GPS, and a web/software stack for emergency response and ambulance navigation.',
    technologies: ['ESP32', 'LoRa', 'GPS', 'Python', 'Firebase', 'React', 'OpenStreetMap'],
    liveUrl: null,
    githubUrl: null,
    verificationNotes: [
      'Status is in development; proposed features are not claimed as completed.',
    ],
  },
  {
    id: 'sems',
    name: 'Smart Employee Management System (SEMS)',
    type: 'Full-stack web application',
    status: 'verification_needed',
    summary:
      'Employee management web application with role-based access control for HR, Team Lead, and Employee roles.',
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'MySQL',
      'JWT',
    ],
    features: ['Role-based access control (HR, Team Lead, Employee)'],
    liveUrl: 'https://sems2026.vercel.app',
    githubUrl: null,
    verificationNotes: ['Confirm final completion status and add public GitHub repository URL.'],
  },
  {
    id: 'weather-smart-irrigation',
    name: 'Weather Based Smart Irrigation System',
    type: 'IoT hardware and web project',
    status: 'verification_needed',
    summary:
      'IoT-based smart irrigation system supporting automatic control and website-based manual control using environmental sensors.',
    technologies: [
      'ESP32',
      'Soil moisture sensor',
      'Rain sensor',
      'Humidity sensor',
      'ThingSpeak',
      'Firebase',
    ],
    features: ['Automatic irrigation control', 'Website-based manual control'],
    liveUrl: null,
    githubUrl: null,
    verificationNotes: ['Confirm completion status and add public GitHub repository URL.'],
  },
  {
    id: 'ai-smart-education-system',
    name: 'AI Smart Education System',
    type: 'AI web application',
    status: 'verification_needed',
    summary:
      'AI-powered education web platform built with Next.js, Firebase, Gemini, and Teachable Machine.',
    technologies: ['Next.js', 'Firebase', 'Gemini', 'Teachable Machine'],
    liveUrl: 'https://ai-smart-education-system-1egk.vercel.app',
    githubUrl: null,
    verificationNotes: ['Confirm completion status and add public GitHub repository URL.'],
  },
  {
    id: 'labtech',
    name: 'LABTech',
    type: 'Government laboratory record digitization project',
    status: 'in_development',
    summary:
      'Project focused on digitizing government laboratory records across mobile and web interfaces.',
    technologies: [
      'React Native',
      'Expo',
      'React',
      'TypeScript',
      'Vite',
      'FastAPI',
      'PostgreSQL',
    ],
    liveUrl: null,
    githubUrl: null,
    verificationNotes: ['Status is in development; planned features remain separate from completed work.'],
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    organization: 'Salem Steel Plant – Steel Authority of India Limited (SAIL)',
    role: 'Industrial Internship (Verify exact designation)',
    period: '11–24 December 2025',
    type: 'internship',
    areasExposed: ['SMS', 'HRM', 'CRM', 'Stainless Steel Blanking Line'],
    responsibilities: null,
    verificationNote:
      'Responsibilities intentionally omitted until verified against certificate wording.',
  },
  {
    organization: 'Mahendra Engineering College',
    role: 'Student President',
    period: '2026',
    type: 'leadership',
    responsibilities: null,
    verificationNote: 'Verify exact organization title and responsibilities.',
  },
  {
    organization: 'Electrical and Electronics Engineering Department',
    role: 'Department Association Secretary',
    period: '2026–2027',
    type: 'leadership',
    responsibilities: null,
    verificationNote: 'Verify exact wording and responsibilities.',
  },
  {
    organization: 'Innovtrix',
    role: 'Co-founder / Senior Software Developer',
    period: 'Dates pending verification',
    type: 'entrepreneurship',
    responsibilities: null,
    verificationNote: 'Verify start/end dates and role responsibilities before publication.',
  },
  {
    organization: 'PS-TEX',
    role: 'Founder & CEO',
    period: 'Dates pending verification',
    type: 'entrepreneurship',
    responsibilities: null,
    verificationNote: 'Verify start/end dates and business description before publication.',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    title: 'Best Innovation Award',
    event: 'Sengundar Engineering College Hackathon',
    year: 'Verify year',
    category: 'award',
    verificationNote: 'Verify exact event name, year, and award wording.',
  },
  {
    title: 'Second Prize',
    event: 'Sona College Project Expo',
    year: '2026',
    category: 'award',
    verificationNote: 'Verify project presented and certificate wording.',
  },
  {
    title: 'Third Prize',
    event: 'Government College of Engineering Salem — solo performance',
    year: 'Verify year',
    category: 'award',
    verificationNote: 'Verify exact category and year.',
  },
  {
    title: 'Hackathon Participation',
    event: 'KPR Hackathon',
    year: 'Verify year',
    category: 'participation',
  },
  {
    title: 'Hackathon Participation',
    event: 'SRM Hackathon',
    year: 'Verify year',
    category: 'participation',
  },
  {
    title: 'Paper Presentations',
    event: 'Technical paper presentations',
    year: 'Verify details',
    category: 'activity',
    count: 2,
  },
  {
    title: 'Project Expos',
    event: 'Engineering project exhibitions',
    year: 'Verify details',
    category: 'activity',
    count: 2,
  },
  {
    title: 'Ideathon',
    event: 'Innovation ideathon participation',
    year: 'Verify details',
    category: 'activity',
    count: 1,
  },
];

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'about',
    title: 'Tell me about Prasanth',
    subtitle: 'Profile, education, and goals',
    prompt: 'Tell me about Prasanth, his education, and career goals.',
    icon: 'user',
    accent: 'blue',
  },
];

export const GEMINI_MODELS: GeminiModelOption[] = [
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite', badge: 'Default' },
  { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash', badge: 'Fast' },
  { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview' },
];
