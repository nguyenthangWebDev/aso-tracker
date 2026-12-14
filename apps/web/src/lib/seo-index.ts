import type { ChartType } from '@aso/shared';
import { HTML_LANG, LOCALES, lp, type Locale } from '../i18n/config';

/**
 * Which programmatic pages we ask Google to index.
 *
 * The site has thousands of generated chart/idea URLs (5 languages × 2 stores × countries × categories × charts)
 * on a new domain. Google ignores most of them as thin or duplicate, which wastes crawl budget.
 * So we index a small, strong subset; everything else stays reachable but is `noindex, follow`
 * and left out of the sitemap.
 */

/** Translated chart pages are only indexed for the countries whose users read that language. */
export const LOCALE_CHART_COUNTRIES: Record<Locale, readonly string[] | 'all'> = {
  en: 'all',
  vi: ['vn'],
  ja: ['jp'],
  hi: ['in'],
  zh: [],
};

/** Charts with fewer apps than this are too thin to index. */
export const MIN_INDEXED_CHART_ITEMS = 10;

export function chartCountryIndexable(lang: Locale, country: string): boolean {
  const allowed = LOCALE_CHART_COUNTRIES[lang];
  return allowed === 'all' || allowed.includes(country);
}

/**
 * A /top-charts/<store>/<country>/<category>/<chart> page.
 * Indexed: every chart of "All apps", plus Top Free / Top Grossing of each category.
 * Not indexed: per-category Top Paid (rare searches, often near-empty), thin charts, translations for other countries.
 */
export function chartIndexable(lang: Locale, country: string, category: string, chart: ChartType, items?: number): boolean {
  if (items !== undefined && items < MIN_INDEXED_CHART_ITEMS) return false;
  if (!chartCountryIndexable(lang, country)) return false;
  return category === 'all' || chart !== 'paid';
}

/** App idea pages are built from US English keyword data: only the English version is indexed. */
export function ideaIndexable(lang: Locale): boolean {
  return lang === 'en';
}

/** hreflang alternates limited to the languages where the page is indexable (x-default = English). */
export function indexedAlternates(path: string, indexable: (lang: Locale) => boolean): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of LOCALES) if (indexable(l)) out[HTML_LANG[l]] = lp(l, path);
  if (indexable('en')) out['x-default'] = path;
  return out;
}

export const NOINDEX_FOLLOW = { index: false, follow: true } as const;
