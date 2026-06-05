import type { ResumeLayoutId } from './resume-layout.types';

export function layoutStyles(id: ResumeLayoutId, accent: string, font: string): string {
  const shared = `
    .rb-page { font-family: ${font}; color: #1e293b; font-size: 10.5pt; line-height: 1.45; max-width: 210mm; margin: 0 auto; }
    .rb-muted { color: #64748b; font-size: 9.5pt; }
    .rb-dates { font-size: 9pt; color: #94a3b8; margin: 2px 0 4px; }
    .rb-desc, .rb-summary { margin: 0; font-size: 10pt; }
    .rb-entry { margin-bottom: 10px; }
    .rb-tech { font-size: 9pt; color: #64748b; margin: 4px 0 0; }
  `;

  const blocks: Record<ResumeLayoutId, string> = {
    'modern-pro': `
      .rb-header { border-bottom: 2px solid ${accent}; padding-bottom: 12px; margin-bottom: 16px; }
      .rb-name { font-size: 22pt; font-weight: 700; margin: 0; color: ${accent}; letter-spacing: -0.02em; }
      .rb-title { font-size: 11pt; color: #64748b; margin: 4px 0 0; }
      .rb-contact { font-size: 9pt; color: #64748b; margin-top: 8px; display: flex; flex-wrap: wrap; gap: 12px; }
      .rb-section-title { font-size: 10pt; text-transform: uppercase; letter-spacing: 0.08em;
        color: ${accent}; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin: 18px 0 8px; }
      .rb-entry-head { display: flex; flex-direction: column; gap: 2px; }
      .rb-skills { display: flex; flex-wrap: wrap; gap: 6px; }
      .rb-skill { background: #f1f5f9; padding: 3px 8px; border-radius: 4px; font-size: 9pt; }
    `,
    'minimal-clear': `
      .rb-header { margin-bottom: 28px; }
      .rb-name { font-size: 20pt; font-weight: 300; margin: 0; color: #0f172a; letter-spacing: 0.04em; }
      .rb-title { font-size: 10pt; color: #94a3b8; margin: 6px 0 0; font-weight: 400; }
      .rb-contact { font-size: 9pt; color: #94a3b8; margin-top: 14px; line-height: 1.8; }
      .rb-contact span { display: block; }
      .rb-section-title { font-size: 9pt; font-weight: 600; color: #334155; margin: 28px 0 10px;
        text-transform: none; letter-spacing: 0.02em; border: none; padding: 0; }
      .rb-entry-head { display: flex; flex-direction: column; gap: 2px; }
      .rb-skills { color: #475569; font-size: 10pt; line-height: 1.6; }
      .rb-skill { background: none; padding: 0; border-radius: 0; }
      .rb-skill:not(:last-child)::after { content: ' · '; color: #cbd5e1; }
    `,
    'corporate-exec': `
      .rb-header { text-align: center; padding-bottom: 16px; margin-bottom: 20px;
        border-bottom: 1px solid #cbd5e1; }
      .rb-name { font-size: 21pt; font-weight: 600; margin: 0; color: ${accent}; }
      .rb-title { font-size: 11pt; color: #64748b; margin: 6px 0 0; font-style: italic; }
      .rb-contact { font-size: 9pt; color: #64748b; margin-top: 10px; justify-content: center;
        display: flex; flex-wrap: wrap; gap: 8px 16px; }
      .rb-section-title { font-size: 11pt; text-align: center; color: ${accent}; margin: 22px 0 12px;
        border: none; text-transform: none; letter-spacing: 0.04em; font-weight: 600; }
      .rb-section-title::after { content: ''; display: block; width: 48px; height: 1px;
        background: ${accent}; margin: 6px auto 0; }
      .rb-entry-head { display: flex; flex-direction: column; gap: 2px; text-align: center; }
      .rb-dates { text-align: center; }
      .rb-desc, .rb-summary { text-align: justify; }
      .rb-skills { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
      .rb-skill { border: 1px solid #e2e8f0; padding: 3px 10px; border-radius: 2px; font-size: 9pt; }
    `,
    'creative-portfolio': `
      .rb-grid { display: grid; grid-template-columns: 34% 1fr; min-height: 100%; }
      .rb-sidebar { background: ${accent}; color: #fff; padding: 24px 18px; }
      .rb-sidebar .rb-name { font-size: 16pt; font-weight: 700; margin: 0; color: #fff; line-height: 1.2; }
      .rb-sidebar .rb-title { font-size: 9.5pt; color: rgba(255,255,255,0.85); margin: 8px 0 0; }
      .rb-sidebar .rb-contact { font-size: 8.5pt; margin-top: 16px; display: flex; flex-direction: column; gap: 6px; color: rgba(255,255,255,0.9); }
      .rb-sidebar .rb-section-title { font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.12em;
        color: #fff; border-bottom: 1px solid rgba(255,255,255,0.35); padding-bottom: 4px; margin: 20px 0 8px; }
      .rb-sidebar .rb-muted, .rb-sidebar .rb-dates { color: rgba(255,255,255,0.75); }
      .rb-sidebar .rb-skill { background: rgba(255,255,255,0.2); color: #fff; padding: 3px 8px; border-radius: 3px; font-size: 8.5pt; }
      .rb-sidebar .rb-skills { display: flex; flex-wrap: wrap; gap: 5px; }
      .rb-main { padding: 24px 22px; }
      .rb-main .rb-section-title { font-size: 11pt; font-weight: 700; color: ${accent}; margin: 0 0 10px;
        border-left: 4px solid ${accent}; padding-left: 10px; text-transform: none; letter-spacing: 0; }
      .rb-main .rb-section-block { margin-bottom: 18px; }
      .rb-main .rb-entry-head strong { font-size: 10.5pt; color: #0f172a; }
    `,
    'ats-optimized': `
      .rb-header { margin-bottom: 14px; border-bottom: 1px solid #000; padding-bottom: 8px; }
      .rb-name { font-size: 14pt; font-weight: 700; margin: 0; color: #000; }
      .rb-title { font-size: 11pt; margin: 2px 0 0; color: #000; }
      .rb-contact { font-size: 10pt; margin-top: 6px; color: #000; }
      .rb-contact span { display: block; }
      .rb-section-title { font-size: 11pt; font-weight: 700; color: #000; margin: 14px 0 6px;
        text-transform: none; border: none; letter-spacing: 0; }
      .rb-entry-head { display: block; }
      .rb-dates { color: #000; font-size: 10pt; }
      .rb-skills { font-size: 10pt; color: #000; }
      .rb-skill { background: none; padding: 0; border-radius: 0; display: inline; }
      .rb-skill:not(:last-child)::after { content: ', '; }
    `,
    'modern-slate': `
      .rb-grid { display: grid; grid-template-columns: 30% 1fr; min-height: 100%; }
      .rb-sidebar { background: #f1f5f9; border-right: 1px solid #e2e8f0; padding: 22px 16px; }
      .rb-sidebar .rb-name { font-size: 14pt; font-weight: 700; margin: 0; color: ${accent}; }
      .rb-sidebar .rb-title { font-size: 9pt; color: #64748b; margin: 6px 0 0; }
      .rb-sidebar .rb-contact { font-size: 8.5pt; margin-top: 14px; display: flex; flex-direction: column; gap: 5px; color: #475569; }
      .rb-sidebar .rb-section-title { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1em;
        color: ${accent}; margin: 18px 0 6px; border: none; padding: 0; }
      .rb-sidebar .rb-skill { background: #fff; border: 1px solid #e2e8f0; color: #334155;
        padding: 2px 7px; border-radius: 4px; font-size: 8.5pt; }
      .rb-sidebar .rb-skills { display: flex; flex-wrap: wrap; gap: 4px; }
      .rb-main { padding: 22px 20px; }
      .rb-main .rb-section-title { font-size: 9.5pt; text-transform: uppercase; letter-spacing: 0.08em;
        color: ${accent}; border-bottom: 2px solid ${accent}; padding-bottom: 3px; margin: 0 0 10px; }
      .rb-main .rb-section-block { margin-bottom: 16px; }
    `,
    'minimal-mono': `
      .rb-header { border-left: 4px solid #18181b; padding-left: 14px; margin-bottom: 18px; }
      .rb-name { font-size: 20pt; font-weight: 700; margin: 0; color: #18181b; letter-spacing: -0.03em; }
      .rb-title { font-size: 10pt; color: #52525b; margin: 4px 0 0; }
      .rb-contact { font-size: 9pt; color: #71717a; margin-top: 8px; display: flex; flex-wrap: wrap; gap: 10px; }
      .rb-section-block { border-left: 3px solid #e4e4e7; padding-left: 14px; margin-bottom: 16px; }
      .rb-section-title { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.14em;
        color: #18181b; margin: 0 0 8px; border: none; padding: 0; }
      .rb-entry-head { display: flex; flex-direction: column; gap: 2px; }
      .rb-skills { display: flex; flex-wrap: wrap; gap: 0; font-size: 9.5pt; }
      .rb-skill { background: none; padding: 0; }
      .rb-skill:not(:last-child)::after { content: ' / '; color: #a1a1aa; }
    `,
    'corporate-classic': `
      .rb-header { display: flex; justify-content: space-between; align-items: flex-end;
        border-bottom: 2px solid ${accent}; padding-bottom: 10px; margin-bottom: 14px; }
      .rb-header-main { flex: 1; }
      .rb-name { font-size: 18pt; font-weight: 700; margin: 0; color: ${accent}; }
      .rb-title { font-size: 10.5pt; color: #475569; margin: 3px 0 0; }
      .rb-contact { font-size: 8.5pt; color: #64748b; text-align: right; line-height: 1.5; max-width: 42%; }
      .rb-contact span { display: block; }
      .rb-section-title { font-size: 10pt; font-weight: 700; color: ${accent}; margin: 16px 0 8px;
        text-transform: uppercase; letter-spacing: 0.06em; border: none; }
      .rb-entry--row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
      .rb-entry--row .rb-entry-main { flex: 1; min-width: 0; }
      .rb-entry--row .rb-dates { margin: 0; white-space: nowrap; font-weight: 600; color: #475569; }
      .rb-skills { font-size: 10pt; line-height: 1.5; }
      .rb-skill { background: none; padding: 0; }
      .rb-skill:not(:last-child)::after { content: ' • '; color: #94a3b8; }
    `,
  };

  return `<style>${shared}${blocks[id]}</style>`;
}
