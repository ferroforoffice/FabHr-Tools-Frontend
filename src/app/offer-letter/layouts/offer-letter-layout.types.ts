export const OFFER_LETTER_LAYOUT_IDS = ['classic', 'executive', 'modern'] as const;
export type OfferLetterLayoutId = (typeof OFFER_LETTER_LAYOUT_IDS)[number];

export interface OfferLetterLayoutDefinition {
  readonly id: OfferLetterLayoutId;
  readonly title: string;
  /** Shown in alt text / metadata — not on the picker card (thumbnail is primary) */
  readonly description: string;
  /** Static asset under `public/` (e.g. `/offer-letter-layouts/classic-thumb.svg`) */
  readonly thumbnailSrc: string;
  /** Employment kinds this layout supports (API `letterKind` values) */
  readonly supportedLetterKinds: readonly string[];
  readonly shell: (innerHtml: string) => string;
}
