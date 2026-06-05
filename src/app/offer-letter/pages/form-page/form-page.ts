import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { getOfferLetterLayout } from '../../layouts/offer-letter-layout-registry';
import {
  defaultOfferLetterFormDraft,
  OfferLetterDraftService,
  OfferLetterFormDraft,
} from '../../services/offer-letter-draft.service';
import { OfferLetterDocumentRenderService } from '../../services/offer-letter-document-render.service';
import { OfferLetter, OfferLetterResponse } from '../../services/offer-letter';

@Component({
  selector: 'app-form-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './form-page.html',
  styleUrl: './form-page.scss',
})
export class FormPage implements OnInit, OnDestroy {
  readonly totalSteps = 5;
  readonly stepNumbers = [1, 2, 3, 4, 5];
  currentStep = 1;

  readonly maxLogoBytes = 2 * 1024 * 1024;

  formData: OfferLetterFormDraft = defaultOfferLetterFormDraft();

  constructor(
    private service: OfferLetter,
    private docRender: OfferLetterDocumentRenderService,
    private draftService: OfferLetterDraftService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.formData = this.draftService.load() ?? defaultOfferLetterFormDraft();
  }

  ngOnDestroy(): void {
    this.persistDraft();
  }

  get primaryActionLabel(): string {
    if (this.currentStep < this.totalSteps) {
      switch (this.currentStep) {
        case 1:
          return 'Continue to candidate & role →';
        case 2:
          return 'Continue to dates & location →';
        case 3:
          return 'Continue to compensation →';
        case 4:
          return 'Continue to clauses →';
        default:
          return 'Continue →';
      }
    }
    return 'Generate offer letter';
  }

  get backActionLabel(): string {
    if (this.currentStep === 1) {
      return '← Choose layout';
    }
    switch (this.currentStep) {
      case 2:
        return '← Back to company';
      case 3:
        return '← Back to candidate';
      case 4:
        return '← Back to dates';
      case 5:
        return '← Back to compensation';
      default:
        return '← Back';
    }
  }

  progressPercent(): number {
    return (this.currentStep / this.totalSteps) * 100;
  }

  persistDraft(): void {
    this.draftService.save(this.formData);
  }

  sanitizeNumericField(field: 'annualCtc' | 'monthlyGross' | 'bonus' | 'retentionBonus', event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) {
      value = `${parts[0]}.${parts.slice(1).join('')}`;
    }

    input.value = value;
    this.formData[field] = value === '' ? null : Number(value);
    this.persistDraft();
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      alert('Please choose an image file (PNG, JPG, or SVG).');
      input.value = '';
      return;
    }
    if (file.size > this.maxLogoBytes) {
      alert('Logo must be 2 MB or smaller.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.formData.companyLogoDataUrl =
        typeof reader.result === 'string' ? reader.result : null;
      this.persistDraft();
    };
    reader.readAsDataURL(file);
  }

  clearLogo(): void {
    this.formData.companyLogoDataUrl = null;
    this.persistDraft();
  }

  get selectedLayoutTitle(): string {
    return getOfferLetterLayout(this.formData.layoutId).title;
  }

  goBack(): void {
    this.persistDraft();
    if (this.currentStep === 1) {
      void this.router.navigate(['/templates']);
      return;
    }
    this.currentStep -= 1;
  }

  goForward(): void {
    if (this.currentStep < this.totalSteps) {
      if (!this.validateStep(this.currentStep)) {
        return;
      }
      this.persistDraft();
      this.currentStep += 1;
      return;
    }
    this.generate();
  }

  private validateStep(step: number): boolean {
    if (step === 1 && !this.formData.companyName?.trim()) {
      alert('Please enter the company name before continuing.');
      return false;
    }
    if (step === 2) {
      if (!this.formData.candidateName?.trim()) {
        alert('Please enter the candidate name before continuing.');
        return false;
      }
      if (!this.formData.designation?.trim()) {
        alert('Please enter the designation before continuing.');
        return false;
      }
    }
    if (step === 3) {
      if (!this.formData.offerDate?.trim()) {
        alert('Please select the offer date before continuing.');
        return false;
      }
      if (!this.formData.joiningDate?.trim()) {
        alert('Please select the joining date before continuing.');
        return false;
      }
      if (!this.formData.location?.trim()) {
        alert('Please enter the work location before continuing.');
        return false;
      }
    }
    if (step === 4) {
      if (!this.formData.annualCtc && !this.formData.monthlyGross) {
        alert('Please provide Annual CTC or Monthly Gross before continuing.');
        return false;
      }
    }
    return true;
  }

  generate() {
    if (!this.validateStep(1) || !this.validateStep(2) || !this.validateStep(3) || !this.validateStep(4)) {
      alert('Some required fields are missing. Please review earlier steps.');
      return;
    }

    this.persistDraft();

    this.service.generate(this.formData).subscribe({
      next: (res: OfferLetterResponse) => {
        const merged = this.docRender.mergePreviewPayload(res, this.formData.layoutId) ?? res;
        this.service.setPreviewData(merged);
        void this.router.navigate(['/preview'], { state: { preview: merged } });
      },
      error: (err) => {
        console.error('Generate API error:', err);
        alert('Failed to generate offer letter. Please check backend logs.');
      },
    });
  }
}
