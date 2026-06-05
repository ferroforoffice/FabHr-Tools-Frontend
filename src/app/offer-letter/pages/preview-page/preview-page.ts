import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { DEFAULT_OFFER_LETTER_LAYOUT_ID } from '../../layouts/offer-letter-layout-registry';
import { OfferLetterDraftService } from '../../services/offer-letter-draft.service';
import { OfferLetterDocumentRenderService } from '../../services/offer-letter-document-render.service';
import { OfferLetter, OfferLetterResponse } from '../../services/offer-letter';

@Component({
  selector: 'app-preview-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './preview-page.html',
  styleUrl: './preview-page.scss',
})
export class PreviewPage implements OnInit {
  response: OfferLetterResponse | null = null;
  previewHtml = '';
  /** Angular strips &lt;style&gt; from raw iframe srcdoc unless bypassed */
  safeLetterHtml: SafeHtml | null = null;
  editMode = false;

  constructor(
    private service: OfferLetter,
    private docRender: OfferLetterDocumentRenderService,
    private draft: OfferLetterDraftService,
    private router: Router,
    private sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    const fromState = history.state?.preview as OfferLetterResponse | undefined;
    const raw = fromState ?? this.service.getPreviewData();
    const layoutId = this.draft.load()?.layoutId ?? DEFAULT_OFFER_LETTER_LAYOUT_ID;
    this.response = this.docRender.mergePreviewPayload(raw ?? null, layoutId);
    if (this.response?.htmlContent) {
      this.previewHtml = this.response.htmlContent;
    }
    this.refreshTrustedIframe();
  }

  /** Call after HTML edits so iframe keeps styles (trusted app-generated markup only). */
  refreshTrustedIframe(): void {
    if (!this.previewHtml?.trim()) {
      this.safeLetterHtml = null;
      return;
    }
    this.safeLetterHtml = this.sanitizer.bypassSecurityTrustHtml(this.previewHtml);
  }

  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (!this.editMode) {
      this.refreshTrustedIframe();
    }
  }

  backToForm(): void {
    void this.router.navigate(['/form']);
  }

  printOrSavePdf(): void {
    if (!this.previewHtml) {
      return;
    }

    const previewWindow = window.open('', '_blank');
    if (!previewWindow) {
      alert('Popup blocked. Please allow popups and try again.');
      return;
    }

    previewWindow.document.open();
    previewWindow.document.write(this.previewHtml);
    previewWindow.document.close();
    previewWindow.focus();
    previewWindow.print();
  }
}
