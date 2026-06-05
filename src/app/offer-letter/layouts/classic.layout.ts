import type { OfferLetterLayoutDefinition } from './offer-letter-layout.types';

const DESIGN_STYLES = `
:root {
  --ol-ink: #0f172a;
  --ol-muted: #475569;
  --ol-soft: #f1f5f9;
  --ol-line: #e2e8f0;
  --ol-accent: #253275;
  --ol-accent2: #6366f1;
  --ol-card: #f8fafc;
}
@page { margin: 16mm 14mm; size: A4; }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #e8eef5;
  color: var(--ol-ink);
  font-family: "DM Sans", system-ui, sans-serif;
  font-size: 11pt;
  font-optical-sizing: auto;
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
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 25px 80px rgba(15, 23, 42, 0.12), 0 0 1px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}
.ol-ribbon {
  height: 7px;
  background: linear-gradient(90deg, #1a274e 0%, var(--ol-accent) 35%, var(--ol-accent2) 72%, #a855f7 100%);
}
.ol-body {
  padding: 32px 42px 40px;
}
.ol-prose {
  max-width: 72ch;
}
@media print {
  body { background: #fff; }
  .ol-screen-wrap { padding: 0; }
  .ol-sheet { border-radius: 0; box-shadow: none; max-width: none; }
}
.ol-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 20px;
  align-items: start;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--ol-line);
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
  font-family: "Fraunces", Georgia, serif;
  font-weight: 600;
  font-size: 1.55rem;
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
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ol-accent);
  background: linear-gradient(135deg, #eef2ff, #f5f3ff);
  border: 1px solid #e0e7ff;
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
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #94a3b8;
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
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #94a3b8;
}
.ol-title {
  margin: 0 0 18px;
  font-family: "Fraunces", Georgia, serif;
  font-size: 1.42rem;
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
  border: 1px solid var(--ol-line);
  border-radius: 12px;
  padding: 14px 16px;
  min-height: 78px;
}
.ol-summary-item dl {
  margin: 0;
}
.ol-summary-item dt {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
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
  background: linear-gradient(90deg, rgba(37,50,117,0.06), transparent);
  border-left: 3px solid var(--ol-accent);
  border-radius: 0 8px 8px 0;
  font-weight: 600;
}
.ol-clauses {
  margin-top: 26px;
  padding: 18px 18px 14px;
  background: #fafafa;
  border: 1px solid var(--ol-line);
  border-radius: 12px;
}
.ol-clauses-title {
  margin: 0 0 12px;
  font-family: "Fraunces", Georgia, serif;
  font-size: 1.05rem;
  color: var(--ol-accent);
}
.ol-clauses-inner p {
  margin: 0 0 10px;
  font-size: 0.92rem;
  color: #334155;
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

function classicShell(inner: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;1,9..40,400&family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap" rel="stylesheet" />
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

export const classicLayout: OfferLetterLayoutDefinition = {
  id: 'classic',
  title: 'Classic FabHR',
  description: 'Rounded sheet, gradient ribbon, Fraunces headings — the original look.',
  thumbnailSrc: '/offer-letter-layouts/classic-thumb.svg',
  supportedLetterKinds: ['FULL_TIME', 'INTERN', 'CONTRACT'],
  shell: classicShell,
};
