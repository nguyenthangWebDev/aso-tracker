import type { MetadataRoute } from 'next';
import { CHART_COUNTRIES, chartPath, ideaPath, type PlatformValue } from '@aso/shared';
import { siteUrl } from '@/lib/site';
import { getAvailableCharts } from '@/lib/top-charts';
import { createPublicClient } from '@/lib/supabase/public';
import { LOCALES, languageAlternates, lp, type Locale } from '@/i18n/config';
import { chartCountryIndexable, chartIndexable, ideaIndexable, indexedAlternates } from '@/lib/seo-index';
import { GUIDES } from '@/content/guides';
import { COMPETITORS } from '@/content/compare';

export const revalidate = 86400;

async function ideaRows(): Promise<Array<{ platform: PlatformValue; keyword: string; checked_on: string }>> {
  try {
    const { data } = await createPublicClient().from('app_ideas').select('platform, keyword, checked_on').eq('country', 'us').limit(1000);
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const [charts, ideas] = await Promise.all([getAvailableCharts(), ideaRows()]);
  const entries: MetadataRoute.Sitemap = [];
  const abs = (languages: Record<string, string>) => Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, `${base}${v}`]));
  /** One entry per language for a page that exists in every locale (path = English path). */
  const localized = (path: string, e: Omit<MetadataRoute.Sitemap[number], 'url'>) => {
    const languages = abs(languageAlternates(path));
    for (const l of LOCALES) entries.push({ url: `${base}${lp(l, path)}`, ...e, alternates: { languages } });
  };
  /** Like localized(), but only the languages where the page is indexable. */
  const only = (path: string, indexable: (l: Locale) => boolean, e: Omit<MetadataRoute.Sitemap[number], 'url'>) => {
    const languages = abs(indexedAlternates(path, indexable));
    for (const l of LOCALES) if (indexable(l)) entries.push({ url: `${base}${lp(l, path)}`, ...e, alternates: { languages } });
  };

  localized('/', { lastModified: now, changeFrequency: 'daily', priority: 1 });
  localized('/top-charts', { lastModified: now, changeFrequency: 'daily', priority: 0.9 });
  localized('/ideas', { lastModified: now, changeFrequency: 'weekly', priority: 0.9 });
  localized('/keyword-rank-checker', { lastModified: now, changeFrequency: 'monthly', priority: 0.9 });
  localized('/help', { lastModified: now, changeFrequency: 'monthly', priority: 0.6 });
  localized('/pricing', { lastModified: now, changeFrequency: 'monthly', priority: 0.8 });
  localized('/ideas/google-play', { lastModified: now, changeFrequency: 'weekly', priority: 0.8 });
  // English-only content.
  entries.push({ url: `${base}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 });
  for (const g of GUIDES) entries.push({ url: `${base}/guides/${g.slug}`, lastModified: new Date(`${g.updated}T00:00:00Z`), changeFrequency: 'monthly', priority: 0.8 });
  localized('/rising-apps', { lastModified: now, changeFrequency: 'daily', priority: 0.8 });
  localized('/rising-apps/app-store', { lastModified: now, changeFrequency: 'daily', priority: 0.8 });
  localized('/rising-apps/opportunities', { lastModified: now, changeFrequency: 'daily', priority: 0.8 });
  entries.push({ url: `${base}/compare`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 });
  for (const c of COMPETITORS) entries.push({ url: `${base}/compare/${c.slug}`, changeFrequency: 'monthly', priority: 0.6 });
  entries.push(
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  );
  // Programmatic pages: only the subset we want indexed (lib/seo-index.ts), so Google spends its crawl budget on them.
  for (const platform of ['ios', 'android'] as const)
    for (const c of CHART_COUNTRIES)
      only(chartPath(platform, c), (l) => chartCountryIndexable(l, c), { lastModified: now, changeFrequency: 'daily', priority: 0.7 });
  for (const c of charts)
    only(chartPath(c.platform, c.country, c.category, c.chart), (l) => chartIndexable(l, c.country, c.category, c.chart, c.items), {
      lastModified: new Date(`${c.checked_on}T02:30:00Z`),
      changeFrequency: 'daily',
      priority: c.category === 'all' ? 0.7 : 0.6,
    });
  for (const i of ideas)
    only(ideaPath(i.platform, i.keyword), ideaIndexable, { lastModified: new Date(`${i.checked_on}T04:00:00Z`), changeFrequency: 'weekly', priority: 0.7 });
  return entries;
}
