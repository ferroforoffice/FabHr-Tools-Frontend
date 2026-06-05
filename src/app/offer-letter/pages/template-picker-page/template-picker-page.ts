import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  defaultOfferLetterFormDraft,
  OfferLetterDraftService,
} from '../../services/offer-letter-draft.service';
import {
  OFFER_LETTER_LAYOUTS,
  type OfferLetterLayoutId,
} from '../../layouts/offer-letter-layout-registry';

@Component({
  selector: 'app-template-picker-page',
  imports: [],
  templateUrl: './template-picker-page.html',
  styleUrl: './template-picker-page.scss',
})
export class TemplatePickerPage {
  readonly layouts = OFFER_LETTER_LAYOUTS;

  constructor(
    private readonly draft: OfferLetterDraftService,
    private readonly router: Router,
  ) {}

  selectLayout(id: OfferLetterLayoutId): void {
    const base = this.draft.load() ?? defaultOfferLetterFormDraft();
    base.layoutId = id;
    this.draft.save(base);
    void this.router.navigate(['/form']);
  }

  back(): void {
    void this.router.navigate(['/welcome']);
  }
}
