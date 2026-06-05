import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ResumeImportModalComponent } from '../../components/resume-import-modal/resume-import-modal.component';
import { ResumeApiService } from '../../services/resume-api.service';
import type { ResumeDetail, ResumeStatus, ResumeSummary, TemplateItem } from '../../models/resume.models';

@Component({
  selector: 'app-resume-dashboard',
  imports: [RouterLink, FormsModule, ResumeImportModalComponent],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class ResumeDashboardPage implements OnInit {
  private readonly api = inject(ResumeApiService);
  private readonly router = inject(Router);

  readonly resumes = signal<ResumeSummary[]>([]);
  readonly loading = signal(true);
  readonly actionId = signal<number | null>(null);
  readonly showImportModal = signal(false);
  readonly importTemplates = signal<TemplateItem[]>([]);

  search = '';
  statusFilter = '';
  sortBy = 'updated';

  ngOnInit(): void {
    this.load();
    this.api.listTemplates().subscribe({
      next: (t) => this.importTemplates.set(t),
    });
  }

  load(): void {
    this.loading.set(true);
    this.api
      .listResumes({
        search: this.search || undefined,
        status: this.statusFilter || undefined,
        sort: this.sortBy,
      })
      .subscribe({
        next: (list) => {
          this.resumes.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  openResume(id: number): void {
    void this.router.navigate(['/resume/editor', id]);
  }

  createNew(): void {
    void this.router.navigate(['/resume/templates']);
  }

  openImport(): void {
    this.showImportModal.set(true);
  }

  onResumeImported(resume: ResumeDetail): void {
    this.showImportModal.set(false);
    this.load();
    void this.router.navigate(['/resume/editor', resume.id]);
  }

  duplicate(id: number, e: Event): void {
    e.stopPropagation();
    this.actionId.set(id);
    this.api.duplicate(id).subscribe({
      next: () => {
        this.load();
        this.actionId.set(null);
      },
      error: () => this.actionId.set(null),
    });
  }

  deleteResume(id: number, e: Event): void {
    e.stopPropagation();
    if (!confirm('Delete this resume?')) return;
    this.api.deleteResume(id).subscribe(() => this.load());
  }

  renameResume(r: ResumeSummary, e: Event): void {
    e.stopPropagation();
    const title = prompt('Resume title', r.title);
    if (!title?.trim()) return;
    this.api.rename(r.id, title.trim()).subscribe(() => this.load());
  }

  downloadPdf(r: ResumeSummary, e: Event): void {
    e.stopPropagation();
    void this.router.navigate(['/resume/editor', r.id], { queryParams: { print: '1' } });
  }

  statusClass(status: ResumeStatus): string {
    return `rb-badge rb-badge--${status.toLowerCase()}`;
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  atsColor(score: number | null): string {
    if (score == null) return '#94a3b8';
    if (score >= 85) return '#059669';
    if (score >= 70) return '#d97706';
    return '#dc2626';
  }
}
