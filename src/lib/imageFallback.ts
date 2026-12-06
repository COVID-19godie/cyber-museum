import type { SyntheticEvent } from 'react';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function makeArchiveFallbackSvg(
  title: string,
  subtitle = 'CYBER ARCHIVE COLLECTION',
  accent = '#38bdf8'
): string {
  const safeTitle = escapeXml((title || 'Archive Exhibit').slice(0, 24));
  const safeSub = escapeXml((subtitle || 'OPEN ACCESS ARCHIVE').slice(0, 42));
  const safeAccent = escapeXml(accent);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#111827"/>
        <stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#g)"/>
    <circle cx="510" cy="140" r="115" fill="none" stroke="${safeAccent}" stroke-width="2" opacity="0.28"/>
    <circle cx="510" cy="140" r="76" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.14"/>
    <rect x="36" y="34" width="142" height="26" rx="13" fill="rgba(255,255,255,0.08)"/>
    <text x="107" y="51" text-anchor="middle" fill="${safeAccent}" font-family="ui-monospace,monospace" font-size="11" font-weight="700">ARCHIVE PLATE</text>
    <text x="36" y="295" fill="#f8fafc" font-family="system-ui,-apple-system,sans-serif" font-size="26" font-weight="700">${safeTitle}</text>
    <text x="36" y="330" fill="#94a3b8" font-family="system-ui,-apple-system,sans-serif" font-size="15">${safeSub}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getArchiveImageSrc(
  src: string | undefined | null,
  title: string,
  subtitle?: string,
  accent?: string
): string {
  const trimmed = src?.trim();
  return trimmed ? trimmed : makeArchiveFallbackSvg(title, subtitle, accent);
}

export function handleArchiveImageError(
  event: SyntheticEvent<HTMLImageElement>,
  title: string,
  subtitle?: string,
  accent?: string
): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.onerror = null;
  img.src = makeArchiveFallbackSvg(title, subtitle, accent);
}
