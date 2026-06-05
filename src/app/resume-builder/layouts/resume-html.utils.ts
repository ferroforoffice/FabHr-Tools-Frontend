import type { ResumeContent } from '../models/resume.models';

function esc(s: string | undefined | null): string {
  if (!s) return '';
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function nl2br(s: string): string {
  return esc(s).replace(/\n/g, '<br/>');
}

export function sectionTitle(label: string): string {
  return `<h2 class="rb-section-title">${esc(label)}</h2>`;
}

export function renderOrderedSections(
  content: ResumeContent,
  order: string[],
  renderers: Record<string, () => string>
): string {
  return order
    .map((key) => renderers[key]?.() ?? '')
    .filter((html) => html.trim().length > 0)
    .join('');
}

export function renderExperience(content: ResumeContent): string {
  if (!content.experience?.length) return '';
  const items = content.experience
    .map(
      (e) => `
    <div class="rb-entry">
      <div class="rb-entry-head">
        <strong>${esc(e.role)}</strong>
        <span class="rb-muted">${esc(e.company)}${e.location ? ' · ' + esc(e.location) : ''}</span>
      </div>
      <div class="rb-dates">${esc(e.startDate)} – ${e.current ? 'Present' : esc(e.endDate)}</div>
      <p class="rb-desc">${nl2br(e.description)}</p>
    </div>`
    )
    .join('');
  return `${sectionTitle('Experience')}${items}`;
}

export function renderEducation(content: ResumeContent): string {
  if (!content.education?.length) return '';
  const items = content.education
    .map(
      (e) => `
    <div class="rb-entry">
      <strong>${esc(e.degree)}</strong>
      <span class="rb-muted">${esc(e.institution)}</span>
      <div class="rb-dates">${esc(e.startDate)} – ${esc(e.endDate)}</div>
    </div>`
    )
    .join('');
  return `${sectionTitle('Education')}${items}`;
}

export function renderSkills(content: ResumeContent): string {
  if (!content.skills?.length) return '';
  const tags = content.skills.map((s) => `<span class="rb-skill">${esc(s)}</span>`).join('');
  return `${sectionTitle('Skills')}<div class="rb-skills">${tags}</div>`;
}

export function renderSummary(content: ResumeContent): string {
  if (!content.summary?.trim()) return '';
  return `${sectionTitle('Summary')}<p class="rb-summary">${nl2br(content.summary)}</p>`;
}

export function renderProjects(content: ResumeContent): string {
  if (!content.projects?.length) return '';
  const items = content.projects
    .map(
      (p) => `
    <div class="rb-entry">
      <strong>${esc(p.name)}</strong>
      ${p.url ? `<span class="rb-muted">${esc(p.url)}</span>` : ''}
      <p class="rb-desc">${nl2br(p.description)}</p>
      ${p.technologies ? `<p class="rb-tech">${esc(p.technologies)}</p>` : ''}
    </div>`
    )
    .join('');
  return `${sectionTitle('Projects')}${items}`;
}

export function renderListSection(
  title: string,
  items: { title: string; sub?: string; desc?: string }[]
): string {
  if (!items.length) return '';
  const html = items
    .map(
      (i) => `
    <div class="rb-entry">
      <strong>${esc(i.title)}</strong>
      ${i.sub ? `<span class="rb-muted">${esc(i.sub)}</span>` : ''}
      ${i.desc ? `<p class="rb-desc">${nl2br(i.desc)}</p>` : ''}
    </div>`
    )
    .join('');
  return `${sectionTitle(title)}${html}`;
}

const SIDEBAR_SECTION_KEYS = new Set(['skills', 'languages', 'certifications']);

export function splitSectionOrder(sectionOrder: string[]): {
  main: string[];
  sidebar: string[];
} {
  const sidebar: string[] = [];
  const main: string[] = [];
  for (const key of sectionOrder) {
    if (key === 'personalInfo') continue;
    if (SIDEBAR_SECTION_KEYS.has(key)) sidebar.push(key);
    else main.push(key);
  }
  return { main, sidebar };
}

export function wrapSections(html: string, useBlocks: boolean): string {
  if (!html.trim()) return '';
  if (!useBlocks) return html;
  return `<div class="rb-section-block">${html}</div>`;
}

export function renderExperienceRow(content: ResumeContent): string {
  if (!content.experience?.length) return '';
  const items = content.experience
    .map(
      (e) => `
    <div class="rb-entry rb-entry--row">
      <div class="rb-entry-main">
        <strong>${esc(e.role)}</strong>
        <span class="rb-muted">${esc(e.company)}${e.location ? ' · ' + esc(e.location) : ''}</span>
        <p class="rb-desc">${nl2br(e.description)}</p>
      </div>
      <div class="rb-dates">${esc(e.startDate)} – ${e.current ? 'Present' : esc(e.endDate)}</div>
    </div>`
    )
    .join('');
  return `${sectionTitle('Experience')}${items}`;
}

export function renderHeader(content: ResumeContent, variant: 'default' | 'split' = 'default'): string {
  const p = content.personalInfo;
  const contact = [p.email, p.phone, p.location, p.linkedin, p.website]
    .filter(Boolean)
    .map((c) => `<span>${esc(c)}</span>`)
    .join('');
  if (variant === 'split') {
    return `
  <header class="rb-header">
    <div class="rb-header-main">
      <h1 class="rb-name">${esc(p.fullName) || 'Your Name'}</h1>
      <p class="rb-title">${esc(p.jobTitle) || 'Job Title'}</p>
    </div>
    <div class="rb-contact">${contact}</div>
  </header>`;
  }
  return `
  <header class="rb-header">
    <h1 class="rb-name">${esc(p.fullName) || 'Your Name'}</h1>
    <p class="rb-title">${esc(p.jobTitle) || 'Job Title'}</p>
    <div class="rb-contact">${contact}</div>
  </header>`;
}

export function renderSidebarHeader(content: ResumeContent): string {
  const p = content.personalInfo;
  const contact = [p.email, p.phone, p.location, p.linkedin, p.website]
    .filter(Boolean)
    .map((c) => `<span>${esc(c)}</span>`)
    .join('');
  return `
  <header class="rb-header">
    <h1 class="rb-name">${esc(p.fullName) || 'Your Name'}</h1>
    <p class="rb-title">${esc(p.jobTitle) || 'Job Title'}</p>
    <div class="rb-contact">${contact}</div>
  </header>`;
}

export function commonRenderers(
  content: ResumeContent,
  options?: { experience?: 'default' | 'row' }
): Record<string, () => string> {
  const experience =
    options?.experience === 'row'
      ? () => renderExperienceRow(content)
      : () => renderExperience(content);
  return {
    summary: () => renderSummary(content),
    experience,
    education: () => renderEducation(content),
    skills: () => renderSkills(content),
    projects: () => renderProjects(content),
    certifications: () =>
      renderListSection(
        'Certifications',
        (content.certifications ?? []).map((c) => ({
          title: c.name,
          sub: `${c.issuer} · ${c.date}`,
        }))
      ),
    languages: () =>
      renderListSection(
        'Languages',
        (content.languages ?? []).map((l) => ({ title: l.name, sub: l.level }))
      ),
    achievements: () =>
      renderListSection(
        'Achievements',
        (content.achievements ?? []).map((a) => ({
          title: a.title,
          sub: a.date,
          desc: a.description,
        }))
      ),
    customSections: () =>
      (content.customSections ?? [])
        .map(
          (c) =>
            `${sectionTitle(c.title)}<p class="rb-desc">${nl2br(c.content)}</p>`
        )
        .join(''),
  };
}
