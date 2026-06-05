import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ResumeApiService } from '../../services/resume-api.service';
import type { ResumeDetail, TemplateItem } from '../../models/resume.models';

export type ResumeImportTab = 'paste' | 'file';
export type ResumeImportMode = 'create' | 'replace';

@Component({
  selector: 'app-resume-import-modal',
  imports: [FormsModule],
  templateUrl: './resume-import-modal.component.html',
  styleUrl: './resume-import-modal.component.scss',
})
export class ResumeImportModalComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly api = inject(ResumeApiService);
  private scrollLocks: Array<{ el: HTMLElement; overflow: string }> = [];

  /** create = new resume; replace = fill existing editor resume */
  readonly mode = input<ResumeImportMode>('create');
  readonly resumeId = input<number | null>(null);
  readonly templates = input<TemplateItem[]>([]);
  readonly closed = output<void>();
  readonly imported = output<ResumeDetail>();

  readonly tab = signal<ResumeImportTab>('file');
  readonly submitting = signal(false);
  readonly error = signal('');

  pasteText = '';
  selectedFile: File | null = null;
  selectedFileName = '';
  layoutKey = 'ats-optimized';

  ngAfterViewInit(): void {
    this.lockPageScroll();
  }

  ngOnDestroy(): void {
    this.unlockPageScroll();
  }

  setTab(t: ResumeImportTab): void {
    this.tab.set(t);
    this.error.set('');
  }

  onFileSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.selectedFile = file;
    this.selectedFileName = file.name;
    this.error.set('');
  }

  clearFile(): void {
    this.selectedFile = null;
    this.selectedFileName = '';
  }

  canSubmit(): boolean {
    if (this.submitting()) return false;
    switch (this.tab()) {
      case 'paste':
        return this.pasteText.trim().length >= 80;
      case 'file':
        return !!this.selectedFile;
      default:
        return false;
    }
  }

  submit(): void {
    if (!this.canSubmit()) return;
    if (this.mode() === 'replace' && !this.resumeId()) {
      this.error.set('Resume not loaded.');
      return;
    }
    this.submitting.set(true);
    this.error.set('');

    const done = {
      next: (resume: ResumeDetail) => {
        this.submitting.set(false);
        this.imported.emit(resume);
        this.resetForm();
      },
      error: (err: { error?: { detail?: string } }) => {
        this.submitting.set(false);
        this.error.set(err?.error?.detail ?? 'Failed to import resume. Try pasting plain text.');
      },
    };

    if (this.mode() === 'create') {
      switch (this.tab()) {
        case 'paste':
          this.api
            .importResumeFromText({
              text: this.pasteText.trim(),
              layoutKey: this.layoutKey,
            })
            .subscribe(done);
          break;
        case 'file':
          if (this.selectedFile) {
            this.api
              .importResumeFromFile(this.selectedFile, this.layoutKey)
              .subscribe(done);
          }
          break;
      }
      return;
    }

    const id = this.resumeId()!;
    switch (this.tab()) {
      case 'paste':
        this.api.importResumeIntoExisting(id, this.pasteText.trim()).subscribe(done);
        break;
      case 'file':
        if (this.selectedFile) {
          this.api.importResumeFileIntoExisting(id, this.selectedFile).subscribe(done);
        }
        break;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  onModalWheel(ev: WheelEvent): void {
    const scrollable = this.findScrollableAncestor(ev.target as HTMLElement);
    if (scrollable && this.canScrollFurther(scrollable, ev.deltaY)) {
      return;
    }
    ev.preventDefault();
    ev.stopPropagation();
  }

  close(): void {
    if (this.submitting()) return;
    this.closed.emit();
  }

  private resetForm(): void {
    this.pasteText = '';
    this.clearFile();
    this.tab.set('file');
    this.error.set('');
  }

  private lockPageScroll(): void {
    const seen = new Set<HTMLElement>();
    const lock = (el: HTMLElement) => {
      if (seen.has(el)) return;
      seen.add(el);
      this.scrollLocks.push({ el, overflow: el.style.overflow });
      el.style.overflow = 'hidden';
    };

    let el: HTMLElement | null = this.host.nativeElement.parentElement;
    while (el) {
      if (this.isScrollable(el)) {
        lock(el);
      }
      el = el.parentElement;
    }
    lock(document.body);
    lock(document.documentElement);
  }

  private unlockPageScroll(): void {
    for (const { el, overflow } of this.scrollLocks) {
      el.style.overflow = overflow;
    }
    this.scrollLocks = [];
  }

  private isScrollable(el: HTMLElement): boolean {
    const { overflowY, overflow } = getComputedStyle(el);
    return (
      overflowY === 'auto' ||
      overflowY === 'scroll' ||
      overflow === 'auto' ||
      overflow === 'scroll'
    );
  }

  private findScrollableAncestor(target: HTMLElement): HTMLElement | null {
    const box = this.host.nativeElement.querySelector('.jd-modal__box');
    if (!box?.contains(target)) {
      return null;
    }
    let el: HTMLElement | null = target;
    while (el && el !== box) {
      if (el.scrollHeight > el.clientHeight + 1) {
        const { overflowY } = getComputedStyle(el);
        if (overflowY === 'auto' || overflowY === 'scroll') {
          return el;
        }
      }
      el = el.parentElement;
    }
    if (box instanceof HTMLElement && box.scrollHeight > box.clientHeight + 1) {
      return box;
    }
    return null;
  }

  private canScrollFurther(el: HTMLElement, deltaY: number): boolean {
    if (deltaY < 0) {
      return el.scrollTop > 0;
    }
    if (deltaY > 0) {
      return el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    }
    return false;
  }
}
