import { Injectable } from '@angular/core';
import { buildOfferLetterDocumentBody } from '../layouts/offer-letter-document-body';
import {
  DEFAULT_OFFER_LETTER_LAYOUT_ID,
  getOfferLetterLayout,
  type OfferLetterLayoutId,
} from '../layouts/offer-letter-layout-registry';
import type { OfferLetterDocumentDto, OfferLetterResponse } from './offer-letter';

@Injectable({
  providedIn: 'root',
})
export class OfferLetterDocumentRenderService {
  mergePreviewPayload(
    res: OfferLetterResponse | null,
    layoutId: OfferLetterLayoutId = DEFAULT_OFFER_LETTER_LAYOUT_ID,
  ): OfferLetterResponse | null {
    if (!res) {
      return null;
    }
    if (res.missingFields?.length || !res.document) {
      return res;
    }
    if (res.htmlContent) {
      return res;
    }
    return { ...res, htmlContent: this.render(res.document, layoutId) };
  }

  render(doc: OfferLetterDocumentDto, layoutId: OfferLetterLayoutId = DEFAULT_OFFER_LETTER_LAYOUT_ID): string {
    const inner = buildOfferLetterDocumentBody(doc, layoutId);
    return getOfferLetterLayout(layoutId).shell(inner);
  }
}
