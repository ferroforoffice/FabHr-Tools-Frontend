import type { OfferLetterLayoutDefinition } from './offer-letter-layout.types';

const DESIGN_STYLES = `
:root {
  --ol-ink: #1c1917;
  --ol-muted: #57534e;
  --ol-soft: #faf7f2;
  --ol-line: #d6d3d1;
  --ol-accent: #7f1d1d;
  --ol-accent2: #b45309;
  --ol-card: #fffbeb;
}
@page { margin: 16mm 14mm; size: A4; }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #f5f0e8;
  color: var(--ol-ink);
  font-family: "Source Sans 3", system-ui, sans-serif;
  font-size: 11pt;
  line-height: 1.65;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.ol-screen-wrap {
  padding: 24px 16px 48px;
}
.ol-sheet {
  max-width: 210mm;
  margin: 0 auto;
  background: #fffdf8;
  border-radius: 4px;
  border: 1px solid #e7e5e4;
  box-shadow: 0 18px 50px rgba(28, 25, 23, 0.08), 0 0 0 1px rgba(28, 25, 23, 0.04);
  overflow: hidden;
}
.ol-ribbon {
  height: 6px;
  background: linear-gradient(90deg, #450a0a 0%, var(--ol-accent) 42%, var(--ol-accent2) 100%);
}
.ol-body {
  padding: 34px 44px 42px;
}
.ol-prose {
  max-width: 72ch;
}
@media print {
  body { background: #fff; }
  .ol-screen-wrap { padding: 0; }
  .ol-sheet { border-radius: 0; box-shadow: none; max-width: none; border: none; }
}
.ol-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 20px;
  align-items: start;
  padding-bottom: 22px;
  border-bottom: 2px solid var(--ol-line);
  margin-bottom: 22px;
}
@media (max-width: 640px) {
  .ol-header { grid-template-columns: 1fr; }
}
.ol-logo img {
  max-height: 76px;
  max-width: 220px;
  object-fit: contain;
  display: block;
}
.ol-brand h1 {
  margin: 0 0 6px;
  font-family: "Source Serif 4", Georgia, serif;
  font-weight: 600;
  font-size: 1.52rem;
  color: var(--ol-accent);
  letter-spacing: -0.02em;
}
.ol-brand .ol-addr {
  margin: 0;
  font-size: 0.88rem;
  color: var(--ol-muted);
  max-width: 38ch;
}
.ol-brand .ol-contact {
  margin: 10px 0 0;
  font-size: 0.82rem;
  color: var(--ol-muted);
}
.ol-badge-col {
  text-align: right;
}
.ol-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fff;
  background: var(--ol-accent);
  border: 1px solid #450a0a;
}
.ol-doc-date {
  margin: 12px 0 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  text-align: right;
}
.ol-doc-date-label {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #78716c;
}
.ol-doc-date-value {
  font-size: 0.98rem;
  font-weight: 600;
  color: var(--ol-ink);
}
.ol-kicker {
  margin: 0 0 6px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #78716c;
}
.ol-title {
  margin: 0 0 18px;
  font-family: "Source Serif 4", Georgia, serif;
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--ol-ink);
}
.ol-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 28px;
}
@media (max-width: 720px) {
  .ol-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 480px) {
  .ol-summary {
    grid-template-columns: 1fr;
  }
}
.ol-summary-item {
  background: var(--ol-card);
  border: 1px solid #fde68a;
  border-radius: 6px;
  padding: 14px 16px;
  min-height: 78px;
}
.ol-summary-item dl {
  margin: 0;
}
.ol-summary-item dt {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #92400e;
  margin: 0 0 10px;
  line-height: 1.35;
}
.ol-summary-item dd {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--ol-ink);
  line-height: 1.45;
  word-break: break-word;
}
.ol-prose p {
  margin: 0 0 12px;
}
.ol-prose strong { color: var(--ol-accent); font-weight: 600; }
.ol-to {
  margin-bottom: 14px;
}
.ol-to .ol-name {
  font-weight: 700;
  font-size: 1.05rem;
  margin: 4px 0;
}
.ol-subject {
  margin: 18px 0 14px;
  padding: 10px 14px;
  background: linear-gradient(90deg, rgba(127,29,29,0.08), transparent);
  border-left: 4px solid var(--ol-accent);
  border-radius: 0 6px 6px 0;
  font-weight: 600;
}
.ol-clauses {
  margin-top: 26px;
  padding: 18px 18px 14px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 8px;
}
.ol-clauses-title {
  margin: 0 0 12px;
  font-family: "Source Serif 4", Georgia, serif;
  font-size: 1.05rem;
  color: var(--ol-accent);
}
.ol-clauses-inner p {
  margin: 0 0 10px;
  font-size: 0.92rem;
  color: #44403c;
}
.ol-sign {
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px dashed var(--ol-line);
}
.ol-sign .ol-line {
  margin: 28px 0 8px;
  width: 200px;
  border-bottom: 1px solid var(--ol-ink);
}
.ol-sign .ol-hr-name {
  font-weight: 700;
  margin: 0;
}
.ol-sign .ol-hr-role {
  margin: 3px 0 0;
  font-size: 0.88rem;
  color: var(--ol-muted);
}
`;

function executiveShell(inner: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,600;1,400&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600&display=swap" rel="stylesheet" />
<title>Offer Letter</title>
<style>${DESIGN_STYLES}</style>
</head>
<body>
<div class="ol-screen-wrap">
  <article class="ol-sheet">
    <div class="ol-ribbon" aria-hidden="true"></div>
    <div class="ol-body">${inner}</div>
  </article>
</div>
</body>
</html>`;
}

export const executiveLayout: OfferLetterLayoutDefinition = {
  id: 'executive',
  title: 'Executive warm',
  description: 'Cream paper, serif titles, burgundy accents — formal and print-friendly.',
  thumbnailSrc: '/offer-letter-layouts/executive-thumb.svg',
  supportedLetterKinds: ['FULL_TIME', 'INTERN', 'CONTRACT'],
  shell: executiveShell,
};
