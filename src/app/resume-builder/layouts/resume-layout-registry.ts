import type { ResumeLayoutDefinition, ResumeLayoutId } from './resume-layout.types';
import type { ResumeContent } from '../models/resume.models';
import { layoutStyles } from './resume-layout-styles';
import {
  commonRenderers,
  renderHeader,
  renderOrderedSections,
  renderSidebarHeader,
  splitSectionOrder,
  wrapSections,
} from './resume-html.utils';

interface LayoutMeta {
  id: ResumeLayoutId;
  name: string;
  accent: string;
  font: string;
  extraClass: string;
}

const LAYOUT_META: LayoutMeta[] = [
  { id: 'modern-pro', name: 'Modern Professional', accent: '#4f46e5', font: "'Inter', sans-serif", extraClass: 'rb-modern-pro' },
  { id: 'minimal-clear', name: 'Minimal Clarity', accent: '#334155', font: "'Inter', sans-serif", extraClass: 'rb-minimal' },
  { id: 'corporate-exec', name: 'Corporate Executive', accent: '#1a3a5f', font: 'Georgia, serif', extraClass: 'rb-corporate' },
  { id: 'creative-portfolio', name: 'Creative Portfolio', accent: '#db2777', font: "'Inter', sans-serif", extraClass: 'rb-creative' },
  { id: 'ats-optimized', name: 'ATS Optimized', accent: '#0f172a', font: 'Arial, sans-serif', extraClass: 'rb-ats' },
  { id: 'modern-slate', name: 'Modern Slate', accent: '#6366f1', font: "'Inter', sans-serif", extraClass: 'rb-modern-slate' },
  { id: 'minimal-mono', name: 'Minimal Mono', accent: '#18181b', font: "'Inter', sans-serif", extraClass: 'rb-minimal-mono' },
  { id: 'corporate-classic', name: 'Corporate Classic', accent: '#1e3a5f', font: 'Georgia, serif', extraClass: 'rb-corporate-classic' },
];

function pageShell(meta: LayoutMeta, body: string): string {
  return `${layoutStyles(meta.id, meta.accent, meta.font)}<div class="rb-page ${meta.extraClass}">${body}</div>`;
}

function buildSingleColumn(
  meta: LayoutMeta,
  content: ResumeContent,
  sectionOrder: string[],
  options?: { header?: 'default' | 'split'; experience?: 'default' | 'row'; sectionBlocks?: boolean }
): string {
  const renderers: Record<string, () => string> = {
    ...commonRenderers(content, { experience: options?.experience }),
    personalInfo: () => '',
  };
  const { main } = splitSectionOrder(sectionOrder);
  const sections = main
    .map((key) => renderers[key]?.() ?? '')
    .filter((html) => html.trim().length > 0)
    .map((html) => wrapSections(html, !!options?.sectionBlocks))
    .join('');
  const header = renderHeader(content, options?.header ?? 'default');
  return pageShell(meta, header + sections);
}

function buildSidebarLayout(meta: LayoutMeta, content: ResumeContent, sectionOrder: string[]): string {
  const renderers: Record<string, () => string> = {
    ...commonRenderers(content),
    personalInfo: () => '',
  };
  const { main, sidebar } = splitSectionOrder(sectionOrder);
  const sidebarHtml = sidebar
    .map((key) => renderers[key]?.() ?? '')
    .filter((html) => html.trim().length > 0)
    .join('');
  const mainHtml = main
    .map((key) => renderers[key]?.() ?? '')
    .filter((html) => html.trim().length > 0)
    .map((html) => wrapSections(html, true))
    .join('');
  const body = `
  <div class="rb-grid">
    <aside class="rb-sidebar">${renderSidebarHeader(content)}${sidebarHtml}</aside>
    <main class="rb-main">${mainHtml}</main>
  </div>`;
  return pageShell(meta, body);
}

function buildLayout(meta: LayoutMeta): ResumeLayoutDefinition {
  const builders: Record<ResumeLayoutId, (c: ResumeContent, o: string[]) => string> = {
    'modern-pro': (c, o) => buildSingleColumn(meta, c, o),
    'minimal-clear': (c, o) => buildSingleColumn(meta, c, o),
    'corporate-exec': (c, o) => buildSingleColumn(meta, c, o),
    'creative-portfolio': (c, o) => buildSidebarLayout(meta, c, o),
    'ats-optimized': (c, o) => buildSingleColumn(meta, c, o),
    'modern-slate': (c, o) => buildSidebarLayout(meta, c, o),
    'minimal-mono': (c, o) => buildSingleColumn(meta, c, o, { sectionBlocks: true }),
    'corporate-classic': (c, o) =>
      buildSingleColumn(meta, c, o, { header: 'split', experience: 'row' }),
  };

  return {
    id: meta.id,
    name: meta.name,
    buildHtml: builders[meta.id],
  };
}

const LAYOUTS: ResumeLayoutDefinition[] = LAYOUT_META.map(buildLayout);

const MAP = new Map(LAYOUTS.map((l) => [l.id, l]));

export function getResumeLayout(layoutKey: string): ResumeLayoutDefinition {
  return MAP.get(layoutKey as ResumeLayoutId) ?? LAYOUTS[0];
}

export const RESUME_LAYOUT_IDS = LAYOUTS.map((l) => l.id);
