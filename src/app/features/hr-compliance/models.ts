export interface Question {
  id: string;
  text: string;
  weight?: number;
}

export interface AuditSection {
  title: string;
  questions: Question[];
}

export type AnswerType = 'YES' | 'NO' | 'NOT_SURE' | 'NOT_APPLICABLE';

export interface QuestionsResponse {
  sections: Array<{
    name: string;
    questions: Question[];
  }>;
}

export interface ComplianceCheckResponse {
  overallScore: number | null;
  riskCategory: string;
  sectionScores: Array<{ sectionName: string; score: number | null }>;
  missingItems: string[];
  recommendations: string[];
  criticalWarnings: string[];
  fabhrCta?: {
    message: string;
    primaryButtonLabel: string;
    secondaryButtonLabel: string;
    primaryActionHint: string;
    secondaryActionHint: string;
  };
}

export interface SectionAnswerInsight {
  sectionName: string;
  answeredCount: number;
  yesCount: number;
  noCount: number;
  notSureCount: number;
  notApplicableCount: number;
  score: number;
  riskTag: 'Low' | 'Medium' | 'High';
}
