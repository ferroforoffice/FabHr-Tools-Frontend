export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function e(s: string | null | undefined): string {
  return escapeHtml(s ?? '');
}

export function show(value: string | null | undefined): string {
  const v = (value ?? '').trim();
  return v ? e(v) : '—';
}

/** Format numeric salary strings with grouping; falls back to escaped text */
export function showMoney(value: string | null | undefined): string {
  const raw = (value ?? '').trim();
  if (!raw) {
    return '—';
  }
  const n = Number(raw.replace(/,/g, ''));
  if (Number.isFinite(n)) {
    return escapeHtml(
      n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    );
  }
  return escapeHtml(raw);
}
