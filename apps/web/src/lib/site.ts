export const SITE_NAME = 'ASO Tracker';
export const SITE_TAGLINE = 'Daily keyword rank tracking for App Store & Google Play';

/** Public site URL (no trailing slash). Used for magic-link redirects. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}
