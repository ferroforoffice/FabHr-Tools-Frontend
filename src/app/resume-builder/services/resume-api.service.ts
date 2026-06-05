import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  AIActionResponse,
  ATSAnalysis,
  JobDescriptionItem,
  ResumeDetail,
  ResumeSummary,
  ResumeVersion,
  TemplateItem,
} from '../models/resume.models';

const API = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class ResumeApiService {
  private readonly http = inject(HttpClient);

  listResumes(opts?: {
    search?: string;
    status?: string;
    sort?: string;
  }): Observable<ResumeSummary[]> {
    let params = new HttpParams();
    if (opts?.search) params = params.set('search', opts.search);
    if (opts?.status) params = params.set('status', opts.status);
    if (opts?.sort) params = params.set('sort', opts.sort);
    return this.http.get<ResumeSummary[]>(`${API}/resumes`, { params });
  }

  getResume(id: number): Observable<ResumeDetail> {
    return this.http.get<ResumeDetail>(`${API}/resumes/${id}`);
  }

  createResume(body: {
    title: string;
    layoutKey: string;
    useSampleData: boolean;
  }): Observable<ResumeDetail> {
    return this.http.post<ResumeDetail>(`${API}/resumes`, body);
  }

  updateResume(
    id: number,
    body: Partial<{
      title: string;
      status: string;
      contentJson: unknown;
      sectionOrder: string[];
      atsScore: number;
    }>
  ): Observable<ResumeDetail> {
    return this.http.put<ResumeDetail>(`${API}/resumes/${id}`, body);
  }

  autosave(
    id: number,
    body: Partial<{ contentJson: unknown; sectionOrder: string[]; status: string }>
  ): Observable<ResumeDetail> {
    return this.http.patch<ResumeDetail>(`${API}/resumes/${id}/autosave`, body);
  }

  rename(id: number, title: string): Observable<ResumeDetail> {
    return this.http.patch<ResumeDetail>(`${API}/resumes/${id}/rename`, { title });
  }

  deleteResume(id: number): Observable<void> {
    return this.http.delete<void>(`${API}/resumes/${id}`);
  }

  duplicate(id: number): Observable<ResumeDetail> {
    return this.http.post<ResumeDetail>(`${API}/resumes/${id}/duplicate`, {});
  }

  publicLink(id: number): Observable<{ slug: string; url: string }> {
    return this.http.post<{ slug: string; url: string }>(
      `${API}/resumes/${id}/public-link`,
      {}
    );
  }

  listVersions(id: number): Observable<ResumeVersion[]> {
    return this.http.get<ResumeVersion[]>(`${API}/resumes/${id}/versions`);
  }

  saveVersion(id: number, label?: string): Observable<ResumeVersion> {
    return this.http.post<ResumeVersion>(`${API}/resumes/${id}/versions`, {
      label: label ?? 'Manual snapshot',
    });
  }

  restoreVersion(id: number, versionId: number): Observable<ResumeDetail> {
    return this.http.post<ResumeDetail>(
      `${API}/resumes/${id}/versions/${versionId}/restore`,
      {}
    );
  }

  listTemplates(opts?: {
    category?: string;
    search?: string;
  }): Observable<TemplateItem[]> {
    let params = new HttpParams();
    if (opts?.category) params = params.set('category', opts.category);
    if (opts?.search) params = params.set('search', opts.search);
    return this.http.get<TemplateItem[]>(`${API}/templates`, { params });
  }

  listJobDescriptions(resumeId: number): Observable<JobDescriptionItem[]> {
    return this.http.get<JobDescriptionItem[]>(
      `${API}/resumes/${resumeId}/job-descriptions`
    );
  }

  uploadJobDescription(
    resumeId: number,
    text: string,
    fileName?: string,
    mimeType?: string
  ): Observable<JobDescriptionItem> {
    return this.http.post<JobDescriptionItem>(
      `${API}/resumes/${resumeId}/job-descriptions`,
      { text, fileName, mimeType }
    );
  }

  uploadJobDescriptionFile(resumeId: number, file: File): Observable<JobDescriptionItem> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<JobDescriptionItem>(
      `${API}/resumes/${resumeId}/job-descriptions/upload`,
      form
    );
  }

  uploadJobDescriptionFromUrl(resumeId: number, url: string): Observable<JobDescriptionItem> {
    return this.http.post<JobDescriptionItem>(
      `${API}/resumes/${resumeId}/job-descriptions/from-url`,
      { url }
    );
  }

  analyzeAts(
    resumeId: number,
    jobDescriptionId: number
  ): Observable<ATSAnalysis> {
    return this.http.post<ATSAnalysis>(`${API}/resumes/${resumeId}/ats/analyze`, {
      jobDescriptionId,
    });
  }

  optimizeForJd(
    resumeId: number,
    jobDescriptionId: number
  ): Observable<{ message: string; resume: ResumeDetail }> {
    return this.http.post<{ message: string; resume: ResumeDetail }>(
      `${API}/resumes/${resumeId}/ats/optimize`,
      { jobDescriptionId }
    );
  }

  aiAction(body: {
    action: string;
    targetSection?: string;
    text?: string;
    context?: Record<string, unknown>;
  }): Observable<AIActionResponse> {
    return this.http.post<AIActionResponse>(`${API}/ai/action`, body);
  }

  importResumeFromText(body: {
    text: string;
    layoutKey?: string;
    title?: string;
  }): Observable<ResumeDetail> {
    return this.http.post<ResumeDetail>(`${API}/resumes/import`, body);
  }

  importResumeFromFile(
    file: File,
    layoutKey?: string,
    title?: string
  ): Observable<ResumeDetail> {
    const form = new FormData();
    form.append('file', file);
    if (layoutKey) form.append('layoutKey', layoutKey);
    if (title) form.append('title', title);
    return this.http.post<ResumeDetail>(`${API}/resumes/import/upload`, form);
  }

  importResumeIntoExisting(resumeId: number, text: string): Observable<ResumeDetail> {
    return this.http.post<ResumeDetail>(`${API}/resumes/${resumeId}/import`, { text });
  }

  importResumeFileIntoExisting(resumeId: number, file: File): Observable<ResumeDetail> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ResumeDetail>(`${API}/resumes/${resumeId}/import/upload`, form);
  }
}
