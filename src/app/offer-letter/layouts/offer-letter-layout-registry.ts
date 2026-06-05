import { classicLayout } from './classic.layout';
import { executiveLayout } from './executive.layout';
import { modernJobOfferLayout } from './modern-job-offer.layout';
import type { OfferLetterLayoutDefinition, OfferLetterLayoutId } from './offer-letter-layout.types';
import { OFFER_LETTER_LAYOUT_IDS } from './offer-letter-layout.types';

export { OFFER_LETTER_LAYOUT_IDS, type OfferLetterLayoutId, type OfferLetterLayoutDefinition } from './offer-letter-layout.types';

export const OFFER_LETTER_LAYOUTS: readonly OfferLetterLayoutDefinition[] = [
  classicLayout,
  executiveLayout,
  modernJobOfferLayout,
];

export const DEFAULT_OFFER_LETTER_LAYOUT_ID: OfferLetterLayoutId = 'classic';

export function getOfferLetterLayout(id: OfferLetterLayoutId): OfferLetterLayoutDefinition {
  const found = OFFER_LETTER_LAYOUTS.find((l) => l.id === id);
  return found ?? classicLayout;
}

export function coerceOfferLetterLayoutId(raw: unknown): OfferLetterLayoutId {
  if (typeof raw === 'string' && (OFFER_LETTER_LAYOUT_IDS as readonly string[]).includes(raw)) {
    return raw as OfferLetterLayoutId;
  }
  return DEFAULT_OFFER_LETTER_LAYOUT_ID;
}

export function layoutSupportsLetterKind(
  layout: OfferLetterLayoutDefinition,
  letterKind: string,
): boolean {
  return layout.supportedLetterKinds.includes(letterKind);
}
