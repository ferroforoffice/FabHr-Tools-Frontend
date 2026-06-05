import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ResumeImportModalComponent } from '../../components/resume-import-modal/resume-import-modal.component';
import { ResumeApiService } from '../../services/resume-api.service';
import type { ResumeDetail, TemplateCategory, TemplateItem } from '../../models/resume.models';

const CATEGORIES: { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'MODERN', label: 'Modern' },
  { value: 'MINIMAL', label: 'Minimal' },
  { value: 'CORPORATE', label: 'Corporate' },
  { value: 'CREATIVE', label: 'Creative' },
  { value: 'ATS_FRIENDLY', label: 'ATS Friendly' },
];

@Component({
  selector: 'app-resume-templates',
  imports: [RouterLink, FormsModule, ResumeImportModalComponent],
  templateUrl: './templates-page.html',
  styleUrl: './templates-page.scss',
})
export class ResumeTemplatesPage implements OnInit {
  private readonly api = inject(ResumeApiService);
  private readonly router = inject(Router);

  readonly templates = signal<TemplateItem[]>([]);
  readonly loading = signal(true);
  readonly previewTpl = signal<TemplateItem | null>(null);
  readonly favorites = signal<Set<number>>(new Set());
  readonly creating = signal(false);
  readonly showImportModal = signal(false);

  readonly categories = CATEGORIES;
  category = '';
  search = '';

  ngOnInit(): void {
    const fav = localStorage.getItem('resumeTemplateFavorites');
    if (fav) {
      try {
        this.favorites.set(new Set(JSON.parse(fav) as number[]));
      } catch {
        /* ignore */
      }
    }
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api
      .listTemplates({
        category: this.category || undefined,
        search: this.search || undefined,
      })
      .subscribe({
        next: (t) => {
          this.templates.set(t);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  toggleFavorite(id: number, e: Event): void {
    e.stopPropagation();
    const set = new Set(this.favorites());
    if (set.has(id)) set.delete(id);
    else set.add(id);
    this.favorites.set(set);
    localStorage.setItem('resumeTemplateFavorites', JSON.stringify([...set]));
  }

  isFavorite(id: number): boolean {
    return this.favorites().has(id);
  }

  openPreview(t: TemplateItem): void {
    this.previewTpl.set(t);
  }

  closePreview(): void {
    this.previewTpl.set(null);
  }

  openImport(): void {
    this.showImportModal.set(true);
  }

  onResumeImported(resume: ResumeDetail): void {
    this.showImportModal.set(false);
    void this.router.navigate(['/resume/editor', resume.id]);
  }

  useTemplate(t: TemplateItem): void {
    if (this.creating()) return;
    this.creating.set(true);
    this.api
      .createResume({
        title: `${t.name} Resume`,
        layoutKey: t.layoutKey,
        useSampleData: true,
      })
      .subscribe({
        next: (r) => {
          this.creating.set(false);
          void this.router.navigate(['/resume/editor', r.id]);
        },
        error: () => this.creating.set(false),
      });
  }

  categoryLabel(c: TemplateCategory): string {
    return c.replace(/_/g, ' ');
  }

  filteredTemplates(): TemplateItem[] {
    const list = this.templates();
    const favOnly = false;
    if (!favOnly) return list;
    return list.filter((t) => this.favorites().has(t.id));
  }
}
