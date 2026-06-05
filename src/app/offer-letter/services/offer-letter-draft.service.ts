import { Injectable } from '@angular/core';
import {
  coerceOfferLetterLayoutId,
  DEFAULT_OFFER_LETTER_LAYOUT_ID,
  type OfferLetterLayoutId,
} from '../layouts/offer-letter-layout-registry';

export const OFFER_LETTER_FORM_STORAGE_KEY = 'offerLetterFormDraft';

export interface OfferLetterFormDraft {
  /** Visual document layout — client-only; not sent to the API */
  layoutId: OfferLetterLayoutId;
  type: string;
  offerDate: string;
  companyName: string;
  companyAddress: string;
  hrName: string;
  hrDesignation: string;
  companyEmail: string;
  companyPhone: string;
  companyLogoDataUrl: string | null;
  candidateName: string;
  candidateAddress?: string;
  candidateEmail?: string;
  candidatePhone?: string;
  designation: string;
  joiningDate: string;
  location: string;
  reportingManager: string;
  department: string;
  noticePeriod: string;
  /** Internship length label (e.g. 6 months); maps to API probationPeriod */
  probationPeriod: string;
  workMode: string;
  annualCtc: number | null;
  monthlyGross: number | null;
  bonus: number | null;
  retentionBonus: number | null;
  benefits: string;
  includeProbationClause: boolean;
  includeNdaClause: boolean;
  includeConfidentialityClause: boolean;
  includeTerminationClause: boolean;
  includeRemoteClause: boolean;
}

export function defaultOfferLetterFormDraft(): OfferLetterFormDraft {
  return {
    layoutId: DEFAULT_OFFER_LETTER_LAYOUT_ID,
    type: 'FULL_TIME',
    offerDate: new Date().toISOString().slice(0, 10),
    companyName: '',
    companyAddress: '',
    hrName: '',
    hrDesignation: '',
    companyEmail: '',
    companyPhone: '',
    companyLogoDataUrl: null,
    candidateName: '',
    candidateAddress: '',
    candidateEmail: '',
    candidatePhone: '',
    designation: '',
    joiningDate: '',
    location: '',
    reportingManager: '',
    department: '',
    noticePeriod: '',
    probationPeriod: '',
    workMode: 'Office',
    annualCtc: null,
    monthlyGross: null,
    bonus: null,
    retentionBonus: null,
    benefits: '',
    includeProbationClause: true,
    includeNdaClause: false,
    includeConfidentialityClause: true,
    includeTerminationClause: true,
    includeRemoteClause: false,
  };
}

@Injectable({
  providedIn: 'root',
})
export class OfferLetterDraftService {
  load(): OfferLetterFormDraft | null {
    try {
      const raw = sessionStorage.getItem(OFFER_LETTER_FORM_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<OfferLetterFormDraft>;
      const merged = { ...defaultOfferLetterFormDraft(), ...parsed };
      merged.layoutId = coerceOfferLetterLayoutId(merged.layoutId);
      return merged;
    } catch {
      return null;
    }
  }

  save(draft: OfferLetterFormDraft): void {
    sessionStorage.setItem(OFFER_LETTER_FORM_STORAGE_KEY, JSON.stringify(draft));
  }

  clear(): void {
    sessionStorage.removeItem(OFFER_LETTER_FORM_STORAGE_KEY);
  }
}
