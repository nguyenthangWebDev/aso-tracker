import type { MetadataRoute } from 'next';
import { CHART_COUNTRIES, chartPath, ideaPath, type PlatformValue } from '@aso/shared';
import { siteUrl } from '@/lib/site';
import { getAvailableCharts } from '@/lib/top-charts';
import { createPublicClient } from '@/lib/supabase/public';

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
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/top-charts`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/ideas`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/ideas/google-play`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];
  for (const platform of ['ios', 'android'] as const)
    for (const c of CHART_COUNTRIES) entries.push({ url: `${base}${chartPath(platform, c)}`, lastModified: now, changeFrequency: 'daily', priority: 0.7 });
  for (const c of charts)
    entries.push({
      url: `${base}${chartPath(c.platform, c.country, c.category, c.chart)}`,
      lastModified: new Date(`${c.checked_on}T02:30:00Z`),
      changeFrequency: 'daily',
      priority: 0.6,
    });
  for (const i of ideas)
    entries.push({ url: `${base}${ideaPath(i.platform, i.keyword)}`, lastModified: new Date(`${i.checked_on}T04:00:00Z`), changeFrequency: 'weekly', priority: 0.7 });
  return entries;
}
