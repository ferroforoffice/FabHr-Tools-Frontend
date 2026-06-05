export type ResumeStatus = 'DRAFT' | 'COMPLETED' | 'OPTIMIZED';

export type TemplateCategory =
  | 'MODERN'
  | 'MINIMAL'
  | 'CORPORATE'
  | 'CREATIVE'
  | 'ATS_FRIENDLY';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  url: string;
  description: string;
  technologies: string;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface LanguageEntry {
  id: string;
  name: string;
  level: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  date: string;
  description: string;
}

export interface CustomSectionEntry {
  id: string;
  title: string;
  content: string;
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  languages: LanguageEntry[];
  achievements: AchievementEntry[];
  customSections: CustomSectionEntry[];
}

export interface ResumeSummary {
  id: number;
  title: string;
  status: ResumeStatus;
  templateName: string | null;
  layoutKey: string | null;
  atsScore: number | null;
  updatedAt: string;
  createdAt: string;
}

export interface ResumeDetail extends ResumeSummary {
  templateId: number | null;
  contentJson: ResumeContent;
  sectionOrder: string[];
  publicSlug: string | null;
}

export interface TemplateItem {
  id: number;
  name: string;
  category: TemplateCategory;
  layoutKey: string;
  thumbnailUrl: string;
  atsFriendliness: number;
  description: string;
}

export interface ResumeVersion {
  id: number;
  versionNumber: number;
  label: string;
  contentJson: ResumeContent;
  createdAt: string;
}

export interface ATSAnalysis {
  id: number;
  score: number;
  missingSkills: string[];
  suggestions: string[];
  matchedKeywordsSummary: string;
  analyzedAt: string;
}

export interface JobDescriptionItem {
  id: number;
  resumeId: number;
  fileName: string | null;
  mimeType: string | null;
  extractedKeywords: string[];
  createdAt: string;
}

export interface AIActionResponse {
  action: string;
  result: string;
  message: string;
}

export type EditorSectionKey =
  | 'personalInfo'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'achievements'
  | 'customSections';

export const DEFAULT_SECTION_ORDER: EditorSectionKey[] = [
  'personalInfo',
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
  'achievements',
  'customSections',
];

export const SECTION_LABELS: Record<EditorSectionKey, string> = {
  personalInfo: 'Personal Information',
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
  achievements: 'Achievements',
  customSections: 'Custom Sections',
};

export function emptyResumeContent(): ResumeContent {
  return {
    personalInfo: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      website: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    achievements: [],
    customSections: [],
  };
}

export function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
