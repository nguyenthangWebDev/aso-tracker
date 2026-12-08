export const SITE_NAME = 'AppRank';
/** Default social card (app/opengraph-image.tsx). Child pages that set `openGraph` must list it again, or Next drops it. */
export const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'AppRank' };
export const SITE_TAGLINE = 'Daily keyword rank tracking for App Store & Google Play';

/** Public site URL (no trailing slash). Used for magic-link redirects. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}
