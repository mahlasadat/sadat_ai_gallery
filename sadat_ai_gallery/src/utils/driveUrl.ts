/**
 * Normalizes any Google Drive sharing URL (/view, /open?id=..., /edit, etc.)
 * into its embeddable /preview URL so content renders inside an internal modal
 * without exposing raw external links to visitors.
 */
export function normalizeGoogleDrivePreviewUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.includes('docs.google.com/')) {
    const cleaned = trimmed
      .replace(/\/(edit|view|copy|present)(\?.*)?$/i, '/preview')
      .replace(/\/+$/, '');
    return cleaned.endsWith('/preview') ? cleaned : `${cleaned}/preview`;
  }

  const fileDMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch?.[1]) {
    return `https://drive.google.com/file/d/${fileDMatch[1]}/preview`;
  }

  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryIdMatch?.[1]) {
    return `https://drive.google.com/file/d/${queryIdMatch[1]}/preview`;
  }

  const genericDMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (genericDMatch?.[1]) {
    return `https://drive.google.com/file/d/${genericDMatch[1]}/preview`;
  }

  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return `https://drive.google.com/file/d/${trimmed}/preview`;
  }

  if (trimmed.includes('/view')) {
    return trimmed.replace(/\/view(\?.*)?$/i, '/preview');
  }

  return null;
}

export function toPersianDigits(value: number | string): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}
