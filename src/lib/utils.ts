import type { Locale, LocalizedText } from '../types/cms';

export function t(value: LocalizedText | undefined, locale: Locale, fallback = ''): string {
  if (!value) return fallback;
  const primary = value[locale];
  if (primary && primary.trim().length > 0) return primary;
  const secondary = locale === 'fa' ? value.en : value.fa;
  return secondary || fallback;
}

export function safeUrl(url: string | undefined): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return '#';
  } catch {
    return '#';
  }
}

export function getEmbedIframeUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();

    if (host === 'youtu.be') {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'youtube-nocookie.com' || host === 'www.youtube-nocookie.com') {
      if (u.pathname.startsWith('/embed/')) return u.toString();
      const v = u.searchParams.get('v');
      return v ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}` : null;
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      if (host === 'player.vimeo.com' && u.pathname.startsWith('/video/')) return u.toString();
      const id = u.pathname.replace('/', '').trim();
      return /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
    if (host === 'aparat.com' || host === 'www.aparat.com') {
      const parts = u.pathname.split('/').filter(Boolean);
      const vidIndex = parts.indexOf('v');
      if (vidIndex >= 0 && parts[vidIndex + 1]) {
        return `https://www.aparat.com/video/video/embed/videohash/${encodeURIComponent(parts[vidIndex + 1])}/vt/frame`;
      }
      if (u.pathname.includes('/embed/')) return u.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, idx);
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function formatNumber(num: number, locale: Locale): string {
  try {
    return new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en-US').format(num);
  } catch {
    return String(num);
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80) || `item-${Date.now()}`;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
