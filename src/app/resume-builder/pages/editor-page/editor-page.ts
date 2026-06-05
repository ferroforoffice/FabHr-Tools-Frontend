import {
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  CdkDragDrop,
  DragDropModule,
  type DragConstrainPosition,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { JdUploadModalComponent } from '../../components/jd-upload-modal/jd-upload-modal.component';
import { ResumeImportModalComponent } from '../../components/resume-import-modal/resume-import-modal.component';
import { ResumePreviewComponent } from '../../components/resume-preview/resume-preview.component';
import { ResumeApiService } from '../../services/resume-api.service';
import { ResumeRenderService } from '../../services/resume-render.service';
import { EditorHistoryService } from '../../services/editor-history.service';
import {
  DEFAULT_SECTION_ORDER,
  SECTION_LABELS,
  type EditorSectionKey,
  type JobDescriptionItem,
  type ResumeContent,
  type ResumeDetail,
  type ResumeVersion,
  newId,
} from '../../models/resume.models';

@Component({
  selector: 'app-resume-editor',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ResumePreviewComponent,
    JdUploadModalComponent,
    ResumeImportModalComponent,
    DatePipe,
    DecimalPipe,
    DragDropModule,
  ],
  providers: [EditorHistoryService],
  templateUrl: './editor-page.html',
  styleUrl: './editor-page.scss',
})
export class ResumeEditorPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ResumeApiService);
  private readonly render = inject(ResumeRenderService);
  readonly history = inject(EditorHistoryService);
  private readonly destroyRef = inject(DestroyRef);
  private printOnLoad = false;

  readonly resume = signal<ResumeDetail | null>(null);
  readonly saving = signal(false);
  readonly savedAt = signal<Date | null>(null);
  readonly zoom = signal(0.85);
  readonly activeSection = signal<EditorSectionKey>('personalInfo');
  readonly versions = signal<ResumeVersion[]>([]);
  readonly showVersions = signal(false);
  readonly showAiPanel = signal(false);
  readonly showJdModal = signal(false);
  readonly showResumeImportModal = signal(false);
  readonly showJdPickModal = signal(false);
  readonly jobDescriptions = signal<JobDescriptionItem[]>([]);
  readonly selectedOptimizeJdId = signal<number | null>(null);
  readonly aiMessage = signal('');
  readonly aiLoading = signal(false);
  readonly lastJobDescriptionId = signal<number | null>(null);
  readonly atsScore = signal<number | null>(null);
  readonly completeness = signal(0);

  sectionOrder: string[] = [...DEFAULT_SECTION_ORDER];
  readonly sectionLabels = SECTION_LABELS;
  collapsed = new Set<EditorSectionKey>();

  form = this.buildForm();

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      void this.router.navigate(['/resume']);
      return;
    }
    this.api.getResume(id).subscribe({
      next: (r) => this.initResume(r),
      error: () => void this.router.navigate(['/resume']),
    });
    this.printOnLoad = this.route.snapshot.queryParamMap.get('print') === '1';
  }

  private initResume(r: ResumeDetail): void {
    this.resume.set(r);
    this.sectionOrder = r.sectionOrder?.length
      ? [...r.sectionOrder]
      : [...DEFAULT_SECTION_ORDER];
    this.atsScore.set(r.atsScore);
    this.loadJobDescriptions(r.id);
    this.patchForm(r.contentJson as ResumeContent);
    this.updateCompleteness();
    this.form.valueChanges
      .pipe(debounceTime(2000), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.autosave());
    this.form.valueChanges
      .pipe(debounceTime(400), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateCompleteness());
    if (this.printOnLoad) {
      this.printOnLoad = false;
      setTimeout(() => this.printPdf(), 400);
    }
  }

  private buildForm(): FormGroup {
    return this.fb.group({
      personalInfo: this.fb.group({
        fullName: [''],
        jobTitle: [''],
        email: ['', Validators.email],
        phone: [''],
        location: [''],
        linkedin: [''],
        website: [''],
      }),
      summary: ['', Validators.maxLength(600)],
      experience: this.fb.array([]),
      education: this.fb.array([]),
      skills: this.fb.array([]),
      projects: this.fb.array([]),
      certifications: this.fb.array([]),
      languages: this.fb.array([]),
      achievements: this.fb.array([]),
      customSections: this.fb.array([]),
    });
  }

  private patchForm(c: ResumeContent): void {
    this.form.patchValue({
      personalInfo: c.personalInfo,
      summary: c.summary,
    });
    this.setArray('experience', c.experience, () => this.experienceGroup());
    this.setArray('education', c.education, () => this.educationGroup());
    this.setSkills(c.skills);
    this.setArray('projects', c.projects, () => this.projectGroup());
    this.setArray('certifications', c.certifications, () => this.certGroup());
    this.setArray('languages', c.languages, () => this.languageGroup());
    this.setArray('achievements', c.achievements, () => this.achievementGroup());
    this.setArray('customSections', c.customSections, () => this.customGroup());
  }

  private setArray<T extends object>(
    key: string,
    items: T[],
    factory: () => FormGroup
  ): void {
    const arr = this.form.get(key) as FormArray;
    arr.clear();
    (items ?? []).forEach((item) => {
      const g = factory();
      g.patchValue(item);
      arr.push(g);
    });
  }

  private setSkills(skills: string[]): void {
    const arr = this.form.get('skills') as FormArray;
    arr.clear();
    (skills ?? []).forEach((s) => arr.push(this.fb.control(s)));
  }

  experienceArray(): FormArray {
    return this.form.get('experience') as FormArray;
  }
  educationArray(): FormArray {
    return this.form.get('education') as FormArray;
  }
  skillsArray(): FormArray {
    return this.form.get('skills') as FormArray;
  }
  projectsArray(): FormArray {
    return this.form.get('projects') as FormArray;
  }
  certificationsArray(): FormArray {
    return this.form.get('certifications') as FormArray;
  }
  languagesArray(): FormArray {
    return this.form.get('languages') as FormArray;
  }
  achievementsArray(): FormArray {
    return this.form.get('achievements') as FormArray;
  }
  customArray(): FormArray {
    return this.form.get('customSections') as FormArray;
  }

  private experienceGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      company: [''],
      role: [''],
      location: [''],
      startDate: [''],
      endDate: [''],
      current: [false],
      description: ['', Validators.maxLength(1200)],
    });
  }

  private educationGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      institution: [''],
      degree: [''],
      location: [''],
      startDate: [''],
      endDate: [''],
      gpa: [''],
    });
  }

  private projectGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      name: [''],
      url: [''],
      description: [''],
      technologies: [''],
    });
  }

  private certGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      name: [''],
      issuer: [''],
      date: [''],
    });
  }

  private languageGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      name: [''],
      level: [''],
    });
  }

  private achievementGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      title: [''],
      date: [''],
      description: [''],
    });
  }

  private customGroup(): FormGroup {
    return this.fb.group({
      id: [newId()],
      title: [''],
      content: [''],
    });
  }

  addExperience(): void {
    this.experienceArray().push(this.experienceGroup());
    this.snapshot();
  }
  removeExperience(i: number): void {
    this.experienceArray().removeAt(i);
    this.snapshot();
  }
  addEducation(): void {
    this.educationArray().push(this.educationGroup());
    this.snapshot();
  }
  removeEducation(i: number): void {
    this.educationArray().removeAt(i);
    this.snapshot();
  }
  addSkill(): void {
    this.skillsArray().push(this.fb.control(''));
  }
  removeSkill(i: number): void {
    this.skillsArray().removeAt(i);
  }
  addProject(): void {
    this.projectsArray().push(this.projectGroup());
  }
  addCert(): void {
    this.certificationsArray().push(this.certGroup());
  }
  addLanguage(): void {
    this.languagesArray().push(this.languageGroup());
  }
  addAchievement(): void {
    this.achievementsArray().push(this.achievementGroup());
  }
  addCustom(): void {
    this.customArray().push(this.customGroup());
  }

  contentFromForm(): ResumeContent {
    const v = this.form.getRawValue();
    return {
      personalInfo: v.personalInfo,
      summary: v.summary ?? '',
      experience: v.experience ?? [],
      education: v.education ?? [],
      skills: (v.skills ?? []).filter((s: string) => s?.trim()),
      projects: v.projects ?? [],
      certifications: v.certifications ?? [],
      languages: v.languages ?? [],
      achievements: v.achievements ?? [],
      customSections: v.customSections ?? [],
    };
  }

  autosave(): void {
    const r = this.resume();
    if (!r) return;
    this.saving.set(true);
    this.api
      .autosave(r.id, {
        contentJson: this.contentFromForm(),
        sectionOrder: this.sectionOrder,
      })
      .subscribe({
        next: (updated) => {
          this.resume.set(updated);
          this.saving.set(false);
          this.savedAt.set(new Date());
        },
        error: () => this.saving.set(false),
      });
  }

  saveDraft(): void {
    const r = this.resume();
    if (!r) return;
    this.api.updateResume(r.id, { status: 'DRAFT' }).subscribe((u) => this.resume.set(u));
  }

  markCompleted(): void {
    const r = this.resume();
    if (!r) return;
    this.api.updateResume(r.id, { status: 'COMPLETED' }).subscribe((u) => this.resume.set(u));
  }

  snapshot(): void {
    this.history.push(this.contentFromForm(), this.sectionOrder);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;
    if (event.key === 'z' && !event.shiftKey) {
      event.preventDefault();
      this.undo();
    } else if (event.key === 'y' || (event.key === 'z' && event.shiftKey)) {
      event.preventDefault();
      this.redo();
    }
  }

  toggleAiPanel(): void {
    this.showAiPanel.update((v) => !v);
  }

  undo(): void {
    const snap = this.history.undo({
      content: this.contentFromForm(),
      sectionOrder: this.sectionOrder,
    });
    if (snap) {
      this.patchForm(snap.content);
      this.sectionOrder = snap.sectionOrder;
    }
  }

  redo(): void {
    const snap = this.history.redo({
      content: this.contentFromForm(),
      sectionOrder: this.sectionOrder,
    });
    if (snap) {
      this.patchForm(snap.content);
      this.sectionOrder = snap.sectionOrder;
    }
  }

  selectSection(key: EditorSectionKey): void {
    this.activeSection.set(key);
    document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: 'smooth' });
  }

  toggleCollapse(key: EditorSectionKey): void {
    if (this.collapsed.has(key)) this.collapsed.delete(key);
    else this.collapsed.add(key);
  }

  isCollapsed(key: EditorSectionKey): boolean {
    return this.collapsed.has(key);
  }

  get sidebarSectionKeys(): EditorSectionKey[] {
    return this.sectionOrder.filter((k): k is EditorSectionKey => k !== 'personalInfo');
  }

  /** Visual order of editor blocks; matches sidebar and preview. */
  sectionOrderIndex(key: EditorSectionKey): number {
    const index = this.sectionOrder.indexOf(key);
    return index === -1 ? this.sectionOrder.length : index;
  }

  /** Keep the dragged row aligned with the sidebar list while sliding vertically. */
  readonly constrainSectionDrag: DragConstrainPosition = (point) => {
    const list = document.querySelector<HTMLElement>('.editor__sidebar .sec-list');
    if (!list) return point;
    const { left } = list.getBoundingClientRect();
    return { x: left, y: point.y };
  };

  onSectionDrop(event: CdkDragDrop<EditorSectionKey[]>): void {
    if (event.previousIndex === event.currentIndex) return;
    const keys = [...this.sidebarSectionKeys];
    moveItemInArray(keys, event.previousIndex, event.currentIndex);
    const hasPersonal = this.sectionOrder.includes('personalInfo');
    this.sectionOrder = hasPersonal ? ['personalInfo', ...keys] : [...keys];
    this.snapshot();
    this.autosave();
  }

  summaryLength(): number {
    return (this.form.get('summary')?.value as string)?.length ?? 0;
  }

  updateCompleteness(): void {
    const c = this.contentFromForm();
    let score = 0;
    const checks = [
      !!c.personalInfo.fullName,
      !!c.personalInfo.email,
      !!c.summary,
      c.experience.length > 0,
      c.education.length > 0,
      c.skills.length >= 3,
    ];
    checks.forEach((ok) => {
      if (ok) score += 100 / checks.length;
    });
    this.completeness.set(Math.round(score));
  }

  runAi(action: string): void {
    const text =
      action === 'improve-summary'
        ? (this.form.get('summary')?.value as string)
        : (this.experienceArray().at(0)?.get('description')?.value as string) ?? '';
    if (!text?.trim()) {
      this.aiMessage.set('Add content in the summary or first experience entry first.');
      return;
    }
    this.aiLoading.set(true);
    this.api
      .aiAction({
        action,
        text,
        targetSection: action === 'improve-summary' ? 'summary' : 'experience',
      })
      .subscribe({
        next: (res) => {
          this.aiLoading.set(false);
          this.aiMessage.set(res.message);
          this.snapshot();
          if (action === 'improve-summary') {
            this.form.patchValue({ summary: res.result });
          } else {
            const exp = this.experienceArray().at(0);
            if (exp) exp.patchValue({ description: res.result });
          }
          this.autosave();
        },
        error: (err) => {
          this.aiLoading.set(false);
          this.aiMessage.set(this.aiErrorMessage(err));
        },
      });
  }

  openJdModal(): void {
    this.showJdModal.set(true);
  }

  openResumeImportModal(): void {
    const r = this.resume();
    if (!r) return;
    if (
      !confirm(
        'Importing will replace all current resume content in the editor and preview. Continue?'
      )
    ) {
      return;
    }
    this.showResumeImportModal.set(true);
  }

  onResumeImported(resume: ResumeDetail): void {
    this.showResumeImportModal.set(false);
    this.history.clear();
    this.initResume(resume);
    this.aiMessage.set('Resume imported — review and edit each section as needed.');
  }

  onJdUploaded(jd: JobDescriptionItem): void {
    const r = this.resume();
    if (!r) return;
    this.showJdModal.set(false);
    this.lastJobDescriptionId.set(jd.id);
    this.selectedOptimizeJdId.set(jd.id);
    this.loadJobDescriptions(r.id);
    this.aiLoading.set(true);
    this.api.analyzeAts(r.id, jd.id).subscribe({
      next: (a) => {
        this.aiLoading.set(false);
        this.atsScore.set(a.score);
        this.aiMessage.set(
          `JD added — ATS ${a.score}% — ${a.matchedKeywordsSummary}. Missing: ${a.missingSkills.slice(0, 5).join(', ')}`
        );
      },
      error: (err) => {
        this.aiLoading.set(false);
        this.aiMessage.set(this.aiErrorMessage(err));
      },
    });
  }

  optimizeForJd(): void {
    const r = this.resume();
    if (!r) return;
    this.api.listJobDescriptions(r.id).subscribe({
      next: (list) => {
        this.jobDescriptions.set(list);
        if (list.length === 0) {
          this.aiMessage.set('Add a job description first, then optimize.');
          this.openJdModal();
          return;
        }
        const preferred =
          this.lastJobDescriptionId() && list.some((j) => j.id === this.lastJobDescriptionId())
            ? this.lastJobDescriptionId()
            : list[0].id;
        this.selectedOptimizeJdId.set(preferred);
        this.showJdPickModal.set(true);
      },
      error: (err) => this.aiMessage.set(this.aiErrorMessage(err)),
    });
  }

  closeJdPickModal(): void {
    if (this.aiLoading()) return;
    this.showJdPickModal.set(false);
  }

  selectOptimizeJd(id: number): void {
    this.selectedOptimizeJdId.set(id);
  }

  confirmOptimizeForJd(): void {
    const r = this.resume();
    const jdId = this.selectedOptimizeJdId();
    if (!r || !jdId) return;
    this.showJdPickModal.set(false);
    this.lastJobDescriptionId.set(jdId);
    this.aiLoading.set(true);
    this.api.optimizeForJd(r.id, jdId).subscribe({
      next: ({ message, resume }) => {
        this.aiLoading.set(false);
        this.initResume(resume);
        this.aiMessage.set(message);
      },
      error: (err) => {
        this.aiLoading.set(false);
        this.aiMessage.set(this.aiErrorMessage(err));
      },
    });
  }

  openJdModalFromPick(): void {
    this.showJdPickModal.set(false);
    this.openJdModal();
  }

  jdDisplayLabel(jd: JobDescriptionItem): string {
    return jd.fileName?.trim() || `Job description #${jd.id}`;
  }

  private loadJobDescriptions(resumeId: number): void {
    this.api.listJobDescriptions(resumeId).subscribe({
      next: (list) => this.jobDescriptions.set(list),
    });
  }

  private aiErrorMessage(err: { error?: { detail?: string } }): string {
    return err?.error?.detail ?? 'AI request failed. Check backend logs and GEMINI_API_KEY.';
  }

  loadVersions(): void {
    const r = this.resume();
    if (!r) return;
    this.api.listVersions(r.id).subscribe((v) => {
      this.versions.set(v);
      this.showVersions.set(true);
    });
  }

  restoreVersion(v: ResumeVersion): void {
    const r = this.resume();
    if (!r) return;
    this.api.restoreVersion(r.id, v.id).subscribe((u) => this.initResume(u));
  }

  printPdf(): void {
    const r = this.resume();
    if (!r) return;
    const ok = this.render.openPrintWindow(
      r.layoutKey ?? 'modern-pro',
      this.contentFromForm(),
      this.sectionOrder,
      r.title?.trim() || 'Resume',
    );
    if (!ok) {
      alert('Popup blocked. Allow popups for this site to print or save as PDF.');
    }
  }

  shareLink(): void {
    const r = this.resume();
    if (!r) return;
    this.api.publicLink(r.id).subscribe(({ url }) => {
      const full = `${window.location.origin}${url}`;
      void navigator.clipboard.writeText(full);
      this.aiMessage.set('Public link copied to clipboard');
    });
  }

  zoomIn(): void {
    this.zoom.update((z) => Math.min(1.2, z + 0.05));
  }
  zoomOut(): void {
    this.zoom.update((z) => Math.max(0.5, z - 0.05));
  }

  sectionLabel(key: string): string {
    return SECTION_LABELS[key as EditorSectionKey] ?? key;
  }

  renameTitle(ev: Event): void {
    const r = this.resume();
    const title = (ev.target as HTMLInputElement).value?.trim();
    if (!r || !title) return;
    this.api.rename(r.id, title).subscribe((u) => this.resume.set(u));
  }
}
