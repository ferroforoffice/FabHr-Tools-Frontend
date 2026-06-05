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
import type { JobDescriptionItem } from '../../models/resume.models';

export type JdUploadTab = 'paste' | 'file' | 'url';

@Component({
  selector: 'app-jd-upload-modal',
  imports: [FormsModule],
  templateUrl: './jd-upload-modal.component.html',
  styleUrl: './jd-upload-modal.component.scss',
})
export class JdUploadModalComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly api = inject(ResumeApiService);
  private scrollLocks: Array<{ el: HTMLElement; overflow: string }> = [];

  readonly resumeId = input.required<number>();
  readonly closed = output<void>();
  readonly uploaded = output<JobDescriptionItem>();

  readonly tab = signal<JdUploadTab>('paste');
  readonly submitting = signal(false);
  readonly error = signal('');

  pasteText = '';
  jobUrl = '';
  selectedFile: File | null = null;
  selectedFileName = '';

  ngAfterViewInit(): void {
    this.lockPageScroll();
  }

  ngOnDestroy(): void {
    this.unlockPageScroll();
  }

  setTab(t: JdUploadTab): void {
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
        return this.pasteText.trim().length >= 40;
      case 'file':
        return !!this.selectedFile;
      case 'url':
        return this.jobUrl.trim().length > 8;
      default:
        return false;
    }
  }

  submit(): void {
    if (!this.canSubmit()) return;
    this.submitting.set(true);
    this.error.set('');
    const id = this.resumeId();

    const done = {
      next: (jd: JobDescriptionItem) => {
        this.submitting.set(false);
        this.uploaded.emit(jd);
        this.resetForm();
      },
      error: (err: { error?: { detail?: string } }) => {
        this.submitting.set(false);
        this.error.set(err?.error?.detail ?? 'Failed to add job description.');
      },
    };

    switch (this.tab()) {
      case 'paste':
        this.api
          .uploadJobDescription(id, this.pasteText.trim(), 'Pasted job description', 'text/plain')
          .subscribe(done);
        break;
      case 'file':
        if (this.selectedFile) {
          this.api.uploadJobDescriptionFile(id, this.selectedFile).subscribe(done);
        }
        break;
      case 'url':
        this.api.uploadJobDescriptionFromUrl(id, this.jobUrl.trim()).subscribe(done);
        break;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  /** Stop wheel from reaching the editor when the modal panel has nothing left to scroll. */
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
    this.jobUrl = '';
    this.clearFile();
    this.tab.set('paste');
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
