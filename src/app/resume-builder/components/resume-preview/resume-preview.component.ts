import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import type { ResumeContent } from '../../models/resume.models';
import { ResumeRenderService } from '../../services/resume-render.service';

@Component({
  selector: 'app-resume-preview',
  imports: [],
  templateUrl: './resume-preview.component.html',
  styleUrl: './resume-preview.component.scss',
})
export class ResumePreviewComponent implements OnChanges {
  private readonly renderService = inject(ResumeRenderService);
  private readonly sanitizer = inject(DomSanitizer);

  @Input({ required: true }) layoutKey = 'modern-pro';
  @Input({ required: true }) content!: ResumeContent;
  @Input() sectionOrder: string[] = [];
  @Input() zoom = 1;

  readonly html = signal<SafeHtml>('');

  ngOnChanges(changes: SimpleChanges): void {
    if (this.content) {
      const raw = this.renderService.render(
        this.layoutKey,
        this.content,
        this.sectionOrder.length ? this.sectionOrder : Object.keys(this.content)
      );
      this.html.set(this.sanitizer.bypassSecurityTrustHtml(raw));
    }
  }
}
