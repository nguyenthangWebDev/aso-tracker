import type { Metadata } from 'next';
import { INTL_LOCALE, languageAlternates, lp, type Locale } from '@/i18n/config';
import { SITE_NAME } from '@/lib/site';

/** Canonical + hreflang alternates + localized Open Graph for a public page. `path` is the English path. */
export function pageMetadata(lang: Locale, path: string, title: string, description: string, absoluteTitle = false): Metadata {
  const url = lp(lang, path);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: INTL_LOCALE[lang].replace('-', '_'), title, description, url },
    twitter: { card: 'summary_large_image', title, description },
  };
}
