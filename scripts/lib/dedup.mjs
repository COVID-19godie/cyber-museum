export function normalizeUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  try {
    const u = new URL(raw.trim());
    u.hash = '';
    const dropParams = ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'fbclid'];
    for (const p of dropParams) u.searchParams.delete(p);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = u.pathname.replace(/\/+$/, '') || '/';
    const search = u.searchParams.toString();
    return `${host}${pathname}${search ? '?' + search : ''}`;
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, '');
  }
}

export function normalizeAccession(institutionName, accessionNumber) {
  if (!accessionNumber || typeof accessionNumber !== 'string') return '';
  const inst = (institutionName || 'unknown').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const acc = accessionNumber.trim().toUpperCase().replace(/\s+/g, '');
  return `${inst}:${acc}`;
}

export function normalizeTitleYear(titleEnOrZh, year) {
  const t = (titleEnOrZh || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ')
    .trim();
  if (!t) return '';
  return `${t}::${year ?? 'na'}`;
}
