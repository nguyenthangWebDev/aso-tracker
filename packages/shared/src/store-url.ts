// Parse an App Store / Google Play link (or a bare id) into platform + store_id.
//   iOS:     https://apps.apple.com/us/app/whatsapp/id310633997 → 310633997
//   Android: https://play.google.com/store/apps/details?id=com.whatsapp → com.whatsapp

export type Platform = 'ios' | 'android';

export interface ParsedStoreApp {
  platform: Platform;
  storeId: string;
  /** Storefront country found in the link, if any (lowercase). */
  country: string | null;
}

const IOS_ID_IN_PATH = /\/id(\d{3,15})(?:[/?#]|$)/i;
const IOS_BARE_ID = /^(?:id)?(\d{3,15})$/i;
// Java package name: at least two segments, each starting with a letter.
const ANDROID_PACKAGE = /^[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+$/i;
const APPLE_HOSTS = new Set(['apps.apple.com', 'itunes.apple.com']);
const PLAY_HOSTS = new Set(['play.google.com', 'market.android.com']);

export function isValidAndroidPackage(value: string): boolean {
  return value.length <= 255 && ANDROID_PACKAGE.test(value);
}

function countryOrNull(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.toLowerCase();
  return /^[a-z]{2}$/.test(v) ? v : null;
}

export function parseStoreInput(raw: string): ParsedStoreApp | null {
  const input = raw.trim();
  if (!input) return null;

  // Bare iOS id: "310633997" or "id310633997"
  const bareIos = IOS_BARE_ID.exec(input);
  if (bareIos?.[1]) return { platform: 'ios', storeId: bareIos[1], country: null };

  // market://details?id=com.example
  if (/^market:\/\//i.test(input)) {
    const id = /[?&]id=([^&#]+)/i.exec(input)?.[1];
    return id && isValidAndroidPackage(id) ? { platform: 'android', storeId: id, country: null } : null;
  }

  // Bare Android package: "com.whatsapp"
  if (!input.includes('/') && !input.includes(' ') && isValidAndroidPackage(input)) {
    // A bare domain like "apps.apple.com" is not a package we care about.
    if (APPLE_HOSTS.has(input.toLowerCase()) || PLAY_HOSTS.has(input.toLowerCase())) return null;
    return { platform: 'android', storeId: input, country: null };
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');

  if (APPLE_HOSTS.has(host)) {
    const id = IOS_ID_IN_PATH.exec(url.pathname)?.[1] ?? null;
    if (!id) return null;
    // Path looks like /us/app/name/id123 — first segment is the storefront.
    const firstSegment = url.pathname.split('/').filter(Boolean)[0];
    return { platform: 'ios', storeId: id, country: countryOrNull(firstSegment) };
  }

  if (PLAY_HOSTS.has(host)) {
    const id = url.searchParams.get('id');
    if (!id || !isValidAndroidPackage(id)) return null;
    return { platform: 'android', storeId: id, country: countryOrNull(url.searchParams.get('gl')) };
  }

  return null;
}

/** Public store page for an app. */
export function storeUrl(platform: Platform, storeId: string, country = 'us'): string {
  if (platform === 'ios') return `https://apps.apple.com/${country}/app/id${storeId}`;
  return `https://play.google.com/store/apps/details?id=${encodeURIComponent(storeId)}&gl=${country.toUpperCase()}`;
}
