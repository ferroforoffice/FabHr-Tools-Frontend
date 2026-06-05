import type { OfferLetterDocumentDto } from '../services/offer-letter';
import { e, show, showMoney } from './offer-letter-html-helpers';

function modernClauses(doc: OfferLetterDocumentDto): string {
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
  return `<section class="tm-clauses"><h2 class="tm-clauses__h">Terms &amp; acknowledgements</h2><div class="tm-clauses__body">${chunks.join('')}</div></section>`;
}

function modernSign(doc: OfferLetterDocumentDto): string {
  return `<footer class="tm-sign">
<p>Sincerely,</p>
<p class="tm-sign__name"><strong>${show(doc.hrName)}</strong></p>
<p class="tm-sign__role">${show(doc.hrDesignation)}</p>
<p class="tm-sign__email"><strong>${show(doc.companyEmail)}</strong></p>
</footer>`;
}

/** First letter for monogram when no logo image */
function companyMonogram(doc: OfferLetterDocumentDto): string {
  const t = (doc.companyName ?? '').trim();
  const ch = t ? t.charAt(0).toUpperCase() : '—';
  return e(ch);
}

function modernHeader(doc: OfferLetterDocumentDto): string {
  const hasLogo = !!(doc.companyLogoHtml && doc.companyLogoHtml.trim());
  const logoInner = hasLogo
    ? `<div class="tm-logo__img">${doc.companyLogoHtml}</div>`
    : `<span class="tm-logo__fallback" aria-hidden="true">${companyMonogram(doc)}.</span>`;

  const line1 = doc.companyAddress?.trim() ? e(doc.companyAddress) : e(doc.companyName);
  const email = doc.companyEmail?.trim() ? e(doc.companyEmail) : '—';
  const phone = doc.companyPhone?.trim() ? e(doc.companyPhone) : '—';

  return `<header class="tm-head" role="banner">
<div class="tm-band">
  <div class="tm-band__contact">
    <p>${line1}</p>
    <p>${email} · ${phone}</p>
  </div>
  <div class="tm-band__art" aria-hidden="true">
    <span class="tm-band__stripe tm-band__stripe--dark"></span>
    <span class="tm-band__stripe tm-band__stripe--light"></span>
  </div>
  <div class="tm-logo">${logoInner}</div>
</div>
<div class="tm-rule"></div>
</header>`;
}

function candidateLines(doc: OfferLetterDocumentDto): string {
  const name = `<p class="tm-addr-name"><strong>${e(doc.candidateName)}</strong></p>`;
  const addr = (doc.candidateAddress ?? '').trim();
  const addrHtml = addr
    ? addr
        .split(/\n+/)
        .map((ln) => ln.trim())
        .filter(Boolean)
        .map((ln) => `<p class="tm-addr-line">${e(ln)}</p>`)
        .join('')
    : '';
  const email = doc.candidateEmail?.trim()
    ? `<p class="tm-addr-line">${e(doc.candidateEmail)}</p>`
    : '';
  const phone = doc.candidatePhone?.trim()
    ? `<p class="tm-addr-line">${e(doc.candidatePhone)}</p>`
    : '';
  return `<div class="tm-recipient">${name}${addrHtml}${email}${phone}</div>`;
}

function renderModernFullTime(doc: OfferLetterDocumentDto): string {
  const letter = `
<p class="tm-date">${show(doc.offerDate)}</p>
${candidateLines(doc)}
<p class="tm-sal">Dear ${e(doc.candidateName)},</p>
<p>We are pleased to offer you the position of <strong>${e(doc.designation)}</strong> at <strong>${e(doc.companyName)}</strong>. Your anticipated start date is <strong>${show(doc.joiningDate)}</strong>. You will report to <strong>${show(doc.reportingManager)}</strong> and be based at <strong>${show(doc.location)}</strong>.</p>
<p>Your annual cost-to-company will be <strong>${showMoney(doc.annualCtcFormatted)}</strong>, with a monthly gross component of <strong>${showMoney(doc.monthlyGrossFormatted)}</strong>. Where applicable, variable components are noted as <strong>${showMoney(doc.bonusFormatted)}</strong> and retention-related amounts as <strong>${showMoney(doc.retentionBonusFormatted)}</strong>. Your department is <strong>${show(doc.department)}</strong> and notice period is <strong>${show(doc.noticePeriod)}</strong>. Work mode: <strong>${show(doc.workMode)}</strong>.</p>
<p>Benefits and allowances: <strong>${show(doc.benefits)}</strong>.</p>
<p>We look forward to you joining our team.</p>`;

  return (
    `<article class="tm-doc">` +
    modernHeader(doc) +
    `<main class="tm-main">
<h1 class="tm-title">Job Offer Letter</h1>
<div class="tm-body">${letter}</div>
${modernClauses(doc)}
${modernSign(doc)}
</main></article>`
  );
}

function renderModernIntern(doc: OfferLetterDocumentDto): string {
  const letter = `
<p class="tm-date">${show(doc.offerDate)}</p>
${candidateLines(doc)}
<p class="tm-sal">Dear ${e(doc.candidateName)},</p>
<p>We are pleased to offer you an internship as <strong>${e(doc.designation)}</strong> with <strong>${e(doc.companyName)}</strong>. The programme begins on <strong>${show(doc.joiningDate)}</strong> for <strong>${show(doc.internshipDuration)}</strong>, based primarily at <strong>${show(doc.location)}</strong>.</p>
<p>Your stipend for this period will be <strong>${showMoney(doc.stipendFormatted)}</strong>.</p>
<p>We hope this experience supports your learning and contributions to our team.</p>`;

  return (
    `<article class="tm-doc">` +
    modernHeader(doc) +
    `<main class="tm-main">
<h1 class="tm-title">Internship offer letter</h1>
<div class="tm-body">${letter}</div>
${modernClauses(doc)}
${modernSign(doc)}
</main></article>`
  );
}

function renderModernContract(doc: OfferLetterDocumentDto): string {
  const letter = `
<p class="tm-date">${show(doc.offerDate)}</p>
${candidateLines(doc)}
<p class="tm-sal">Dear ${e(doc.candidateName)},</p>
<p>We are pleased to offer you the role of <strong>${e(doc.designation)}</strong> at <strong>${e(doc.companyName)}</strong> on a contractual basis. The engagement begins on <strong>${show(doc.joiningDate)}</strong> for a term of <strong>${show(doc.contractPeriod)}</strong>, with responsibilities centred on <strong>${show(doc.location)}</strong>.</p>
<p>Contractual compensation is <strong>${showMoney(doc.annualCtcFormatted)}</strong>. Notice and termination will follow <strong>${show(doc.noticePeriod)}</strong> unless otherwise agreed in writing.</p>
<p>Please review all contractual documentation carefully.</p>`;

  return (
    `<article class="tm-doc">` +
    modernHeader(doc) +
    `<main class="tm-main">
<h1 class="tm-title">Contract offer letter</h1>
<div class="tm-body">${letter}</div>
${modernClauses(doc)}
${modernSign(doc)}
</main></article>`
  );
}

/**
 * Template.net–style job offer: gray band + diagonal stripes + overlapping logo,
 * black rule, centered title, traditional letter body (no summary card grid).
 */
export function buildModernJobOfferBody(doc: OfferLetterDocumentDto): string {
  switch (doc.letterKind) {
    case 'INTERN':
      return renderModernIntern(doc);
    case 'CONTRACT':
      return renderModernContract(doc);
    case 'FULL_TIME':
    default:
      return renderModernFullTime(doc);
  }
}
