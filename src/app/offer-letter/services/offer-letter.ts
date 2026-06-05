import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/** Payload from API — layout & typography rendered in the Angular app */
export interface OfferLetterDocumentDto {
  letterKind: string;
  companyLogoHtml: string;
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  hrName: string;
  hrDesignation: string;
  candidateName: string;
  candidateAddress: string;
  candidateEmail: string;
  candidatePhone: string;
  designation: string;
  department: string;
  offerDate: string;
  joiningDate: string;
  location: string;
  reportingManager: string;
  noticePeriod: string;
  workMode: string;
  probationPeriod: string;
  annualCtcFormatted: string;
  monthlyGrossFormatted: string;
  bonusFormatted: string;
  retentionBonusFormatted: string;
  benefits: string;
  internshipDuration: string;
  stipendFormatted: string;
  contractPeriod: string;
  probationClauseHtml: string;
  ndaClauseHtml: string;
  confidentialityClauseHtml: string;
  terminationClauseHtml: string;
  remoteClauseHtml: string;
}

export interface OfferLetterResponse {
  /** Populated after client-side render; may be null from API */
  htmlContent: string | null;
  document: OfferLetterDocumentDto | null;
  missingFields: string[];
  warnings: string[];
}

@Injectable({
  providedIn: 'root',
})
export class OfferLetter {
  private baseUrl = 'http://localhost:8080/api/offer-letter';
  private previewDataSubject = new BehaviorSubject<OfferLetterResponse | null>(null);
  previewData$ = this.previewDataSubject.asObservable();

  constructor(private http: HttpClient) {}

  generate(data: unknown) {
    return this.http.post<OfferLetterResponse>(`${this.baseUrl}/generate`, data);
  }

  setPreviewData(response: OfferLetterResponse) {
    this.previewDataSubject.next(response);
  }

  getPreviewData() {
    return this.previewDataSubject.getValue();
  }
}
