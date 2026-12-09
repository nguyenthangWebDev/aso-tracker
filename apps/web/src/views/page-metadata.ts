import type { Metadata } from 'next';
import { INTL_LOCALE, languageAlternates, lp, type Locale } from '@/i18n/config';
import { OG_IMAGE, SITE_NAME } from '@/lib/site';

/** Open Graph + Twitter fields shared by every public page. */
export function socialMetadata(lang: Locale, url: string, title: string, description?: string): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: { type: 'website', siteName: SITE_NAME, locale: INTL_LOCALE[lang].replace('-', '_'), title, description, url, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
  };
}

/** Canonical + hreflang alternates + localized Open Graph for a public page. `path` is the English path. */
export function pageMetadata(lang: Locale, path: string, title: string, description: string, absoluteTitle = false): Metadata {
  const url = lp(lang, path);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    ...socialMetadata(lang, url, title, description),
  };
}

/** English-only page (guides, comparisons): canonical without hreflang alternates. */
export function englishPageMetadata(path: string, title: string, description: string, type: 'website' | 'article' = 'website'): Metadata {
  const social = socialMetadata('en', path, title, description);
  return {
    title,
    description,
    alternates: { canonical: path },
    ...social,
    openGraph: { ...social.openGraph, type },
  };
}
