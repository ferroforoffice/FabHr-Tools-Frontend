import type { OfferLetterLayoutDefinition } from './offer-letter-layout.types';

const DESIGN_STYLES = `
@page { margin: 18mm 16mm; size: A4; }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #f0f0f0;
  color: #111;
  font-family: "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif;
  font-size: 11pt;
  line-height: 1.5;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.tm-wrap {
  max-width: 210mm;
  margin: 0 auto;
  padding: 18px 12px 40px;
  background: #f0f0f0;
}
@media print {
  body { background: #fff; }
  .tm-wrap { padding: 0; max-width: none; background: #fff; }
}
.tm-doc {
  background: #fff;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
@media print { .tm-doc { box-shadow: none; } }

/* --- Header band (reference: light gray + diagonal accents) --- */
.tm-head {
  position: relative;
  background: #fff;
}
.tm-band {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  min-height: 76px;
  padding: 14px 20px 36px;
  background: #d9d9d9;
}
.tm-band__contact {
  flex: 1;
  min-width: 0;
  padding-right: 120px;
  font-size: 0.72rem;
  line-height: 1.45;
  color: #111;
}
.tm-band__contact p {
  margin: 0 0 2px;
}
/* Clip stripes to the gray band; logo sits outside this box */
.tm-band__art {
  position: absolute;
  right: 64px;
  top: 0;
  bottom: 0;
  width: 96px;
  overflow: hidden;
  pointer-events: none;
}
.tm-band__stripe {
  position: absolute;
  width: 34px;
  height: 130%;
  top: 50%;
  border-radius: 1px;
  transform: translateY(-50%) rotate(36deg);
  transform-origin: center center;
}
.tm-band__stripe--dark {
  right: 22px;
  background: #006978;
}
.tm-band__stripe--light {
  right: 0;
  background: #4dd0e1;
  width: 28px;
}
.tm-logo {
  position: absolute;
  right: 16px;
  bottom: -26px;
  z-index: 2;
  width: 56px;
  height: 56px;
  background: #000;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
}
.tm-logo__fallback {
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1;
}
.tm-logo__img {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: #fff;
}
.tm-logo__img img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.tm-rule {
  height: 2px;
  background: #000;
  margin: 0;
}

/* --- Body --- */
.tm-main {
  padding: 28px 48px 40px;
}
@media (max-width: 600px) {
  .tm-main { padding: 24px 20px 32px; }
}
.tm-title {
  margin: 0 0 28px;
  text-align: center;
  font-size: 1.65rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #111;
}
.tm-body p {
  margin: 0 0 12px;
}
.tm-date {
  margin-bottom: 16px !important;
}
.tm-recipient {
  margin-bottom: 18px;
}
.tm-addr-name {
  margin: 0 0 4px !important;
}
.tm-addr-line {
  margin: 0 0 2px !important;
  font-size: 0.95rem;
}
.tm-sal {
  margin-top: 18px !important;
}
.tm-body strong {
  font-weight: 700;
}
.tm-clauses {
  margin-top: 22px;
  padding: 14px 0 0;
  border-top: 1px solid #ccc;
}
.tm-clauses__h {
  margin: 0 0 8px;
  font-size: 0.95rem;
  font-weight: 700;
}
.tm-clauses__body {
  font-size: 0.88rem;
  color: #333;
}
.tm-clauses__body p {
  margin: 0 0 8px;
}
.tm-sign {
  margin-top: 28px;
}
.tm-sign p {
  margin: 0 0 4px;
}
.tm-sign__name {
  margin-top: 8px !important;
}
.tm-sign__role {
  font-size: 0.95rem;
  color: #333;
}
.tm-sign__email {
  margin-top: 4px !important;
}
`;

function modernShell(inner: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Offer Letter</title>
<style>${DESIGN_STYLES}</style>
</head>
<body>
<div class="tm-wrap">${inner}</div>
</body>
</html>`;
}

export const modernJobOfferLayout: OfferLetterLayoutDefinition = {
  id: 'modern',
  title: 'Modern striped header',
  description:
    'Light gray header band with diagonal teal stripes and overlapping black logo mark, black rule, centered title, and a traditional letter layout like common online job-offer templates.',
  thumbnailSrc: '/offer-letter-layouts/modern-job-offer-thumb.svg',
  supportedLetterKinds: ['FULL_TIME', 'INTERN', 'CONTRACT'],
  shell: modernShell,
};
