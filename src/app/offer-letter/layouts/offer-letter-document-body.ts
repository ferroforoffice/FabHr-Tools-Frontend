import type { OfferLetterDocumentDto } from '../services/offer-letter';
import { buildModernJobOfferBody } from './offer-letter-document-body-modern';
import type { OfferLetterLayoutId } from './offer-letter-layout.types';
import { e, show, showMoney } from './offer-letter-html-helpers';

function clausesBlock(doc: OfferLetterDocumentDto): string {
  const chunks = [
    doc.probationClauseHtml,
    doc.ndaClauseHtml,
    doc.confidentialityClauseHtml,
    doc.terminationClauseHtml,
    doc.remoteClauseHtml,
  ].filter((x) => x && x.trim().length > 0);
  if (!chunks.length) {
    return '';
  }
  return `<section class="ol-clauses"><h3 class="ol-clauses-title">Terms &amp; acknowledgements</h3><div class="ol-clauses-inner">${chunks.join('')}</div></section>`;
}

function kv(label: string, value: string | null | undefined): string {
  return `<div class="ol-summary-item"><dl><dt>${e(label)}</dt><dd>${show(value)}</dd></dl></div>`;
}

function kvMoney(label: string, value: string | null | undefined): string {
  return `<div class="ol-summary-item"><dl><dt>${e(label)}</dt><dd>${showMoney(value)}</dd></dl></div>`;
}

function headerBlock(doc: OfferLetterDocumentDto, badge: string): string {
  const logo = doc.companyLogoHtml ?? '';
  return `<header class="ol-header">
<div>
  ${logo}
  <div class="ol-brand">
    <h1>${e(doc.companyName)}</h1>
    ${doc.companyAddress?.trim() ? `<p class="ol-addr">${e(doc.companyAddress)}</p>` : ''}
    <p class="ol-contact">${[doc.companyEmail, doc.companyPhone].filter((x) => x?.trim()).map(e).join(' · ') || '—'}</p>
  </div>
</div>
<div class="ol-badge-col">
  <span class="ol-badge">${e(badge)}</span>
  <p class="ol-doc-date"><span class="ol-doc-date-label">Document date</span><span class="ol-doc-date-value">${show(doc.offerDate)}</span></p>
</div>
</header>`;
}

function signBlock(doc: OfferLetterDocumentDto): string {
  return `<footer class="ol-sign">
<p>Yours sincerely,</p>
<div class="ol-line" aria-hidden="true"></div>
<p class="ol-hr-name">${show(doc.hrName)}</p>
<p class="ol-hr-role">${show(doc.hrDesignation)}</p>
</footer>`;
}

function candidateExtras(doc: OfferLetterDocumentDto): string {
  const bits = [doc.candidateAddress, doc.candidateEmail, doc.candidatePhone].filter((x) => x?.trim());
  if (!bits.length) {
    return '';
  }
  return `<p class="ol-muted-block" style="margin:6px 0 0;font-size:0.88rem;color:#64748b;">${bits.map((x) => e(x)).join(' · ')}</p>`;
}

function renderFullTimeInner(doc: OfferLetterDocumentDto): string {
  return (
    headerBlock(doc, 'Official offer') +
    `<p class="ol-kicker">Private & confidential</p>
<h2 class="ol-title">Offer of employment</h2>
<div class="ol-summary">
${kv('Joining date', doc.joiningDate)}
${kv('Role', doc.designation)}
${kv('Location', doc.location)}
${kvMoney('Annual CTC', doc.annualCtcFormatted)}
${kvMoney('Monthly gross', doc.monthlyGrossFormatted)}
${kv('Work mode', doc.workMode)}
</div>
<div class="ol-prose">
<div class="ol-to"><p style="margin:0;font-size:0.85rem;color:#64748b;">To</p><p class="ol-name">${e(doc.candidateName)}</p>${candidateExtras(doc)}</div>
<div class="ol-subject">Subject: Offer of employment — ${e(doc.designation)}</div>
<p>Dear ${e(doc.candidateName)},</p>
<p>We are delighted to extend a formal offer for the position of <strong>${e(doc.designation)}</strong> at <strong>${e(doc.companyName)}</strong>.</p>
<p>Your joining date will be <strong>${show(doc.joiningDate)}</strong>. Your primary workplace will be <strong>${show(doc.location)}</strong>, and you will report to <strong>${show(doc.reportingManager)}</strong>.</p>
<p>Your annual cost-to-company is <strong>${showMoney(doc.annualCtcFormatted)}</strong> with a monthly gross component of <strong>${showMoney(doc.monthlyGrossFormatted)}</strong>. Variable / bonus components, where applicable, are indicated as <strong>${showMoney(doc.bonusFormatted)}</strong> and retention arrangements as <strong>${showMoney(doc.retentionBonusFormatted)}</strong>.</p>
<p>Department: <strong>${show(doc.department)}</strong> · Notice period: <strong>${show(doc.noticePeriod)}</strong></p>
<p>Additional benefits and allowances: <strong>${show(doc.benefits)}</strong></p>
<p>We believe your experience will add meaningful momentum to our teams, and we look forward to welcoming you.</p>
</div>` +
    clausesBlock(doc) +
    signBlock(doc)
  );
}

function renderInternInner(doc: OfferLetterDocumentDto): string {
  return (
    headerBlock(doc, 'Internship offer') +
    `<p class="ol-kicker">Private & confidential</p>
<h2 class="ol-title">Internship offer letter</h2>
<div class="ol-summary">
${kv('Start date', doc.joiningDate)}
${kv('Duration', doc.internshipDuration)}
${kvMoney('Stipend', doc.stipendFormatted)}
${kv('Role', doc.designation)}
${kv('Location', doc.location)}
</div>
<div class="ol-prose">
<p>Hi <strong>${e(doc.candidateName)}</strong>,</p>
${candidateExtras(doc)}
<div class="ol-subject">Subject: Internship offer — ${e(doc.designation)}</div>
<p>We are pleased to offer you an internship as <strong>${e(doc.designation)}</strong> with <strong>${e(doc.companyName)}</strong>.</p>
<p>The programme begins on <strong>${show(doc.joiningDate)}</strong> for <strong>${show(doc.internshipDuration)}</strong>, based primarily at <strong>${show(doc.location)}</strong>.</p>
<p>Your stipend for this period will be <strong>${showMoney(doc.stipendFormatted)}</strong>.</p>
<p>We hope this experience accelerates your learning and gives you room to contribute to real initiatives.</p>
</div>` +
    clausesBlock(doc) +
    signBlock(doc)
  );
}

function renderContractInner(doc: OfferLetterDocumentDto): string {
  return (
    headerBlock(doc, 'Contract offer') +
    `<p class="ol-kicker">Private & confidential</p>
<h2 class="ol-title">Contract employment offer</h2>
<div class="ol-summary">
${kv('Commencement', doc.joiningDate)}
${kv('Contract period', doc.contractPeriod)}
${kv('Location', doc.location)}
${kvMoney('Compensation', doc.annualCtcFormatted)}
${kv('Notice period', doc.noticePeriod)}
</div>
<div class="ol-prose">
<div class="ol-to"><p style="margin:0;font-size:0.85rem;color:#64748b;">To</p><p class="ol-name">${e(doc.candidateName)}</p>${candidateExtras(doc)}</div>
<div class="ol-subject">Subject: Contract offer — ${e(doc.designation)}</div>
<p>Dear ${e(doc.candidateName)},</p>
<p>We are pleased to offer you the role of <strong>${e(doc.designation)}</strong> at <strong>${e(doc.companyName)}</strong> on a contractual basis.</p>
<p>The engagement begins on <strong>${show(doc.joiningDate)}</strong> for an agreed term of <strong>${show(doc.contractPeriod)}</strong>, with primary responsibilities delivered from <strong>${show(doc.location)}</strong>.</p>
<p>Contractual compensation is set at <strong>${showMoney(doc.annualCtcFormatted)}</strong>. Notice and termination will follow <strong>${show(doc.noticePeriod)}</strong> unless superseded by your agreement or policy.</p>
<p>Please review all contractual documents carefully and comply with confidentiality, conduct, and safety guidelines communicated during onboarding.</p>
</div>` +
    clausesBlock(doc) +
    signBlock(doc)
  );
}

/** Letter HTML: card layouts share `ol-*` markup; `modern` uses a separate letterhead structure. */
export function buildOfferLetterDocumentBody(
  doc: OfferLetterDocumentDto,
  layoutId: OfferLetterLayoutId,
): string {
  if (layoutId === 'modern') {
    return buildModernJobOfferBody(doc);
  }
  switch (doc.letterKind) {
    case 'INTERN':
      return renderInternInner(doc);
    case 'CONTRACT':
      return renderContractInner(doc);
    case 'FULL_TIME':
    default:
      return renderFullTimeInner(doc);
  }
}
