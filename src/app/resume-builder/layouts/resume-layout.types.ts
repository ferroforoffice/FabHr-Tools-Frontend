import type { ResumeContent } from '../models/resume.models';

export type ResumeLayoutId =
  | 'modern-pro'
  | 'minimal-clear'
  | 'corporate-exec'
  | 'creative-portfolio'
  | 'ats-optimized'
  | 'modern-slate'
  | 'minimal-mono'
  | 'corporate-classic';

export interface ResumeLayoutDefinition {
  id: ResumeLayoutId;
  name: string;
  buildHtml: (content: ResumeContent, sectionOrder: string[]) => string;
}
