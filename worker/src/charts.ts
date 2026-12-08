// Top charts: fetch + parse (App Store RSS, google-play-scraper list()).

import gplay from 'google-play-scraper';
import { gplayCall } from './android';
import {
  CHART_CATEGORIES,
  CHART_COUNTRIES,
  CHART_SIZE,
  CHART_TYPES,
  type ChartCategory,
  type ChartType,
  type PlatformValue,
  type TopChartItem,
} from '@aso/shared';
import { fetchWithTimeout, isRetryableStatus, RetryableError } from './rate-limit';

export interface ChartJob {
  platform: PlatformValue;
  country: string;
  category: ChartCategory;
  chart: ChartType;
}

/** Every (platform, country, category, chart) combination to fetch. */
export function planChartJobs(
  countries: readonly string[] = CHART_COUNTRIES,
  categories: readonly ChartCategory[] = CHART_CATEGORIES,
  charts: readonly ChartType[] = CHART_TYPES.map((c) => c.id),
): ChartJob[] {
  const jobs: ChartJob[] = [];
  for (const platform of ['ios', 'android'] as const)
    for (const country of countries)
      for (const category of categories)
        for (const chart of charts) jobs.push({ platform, country, category, chart });
  return jobs;
}

const IOS_FEED: Record<ChartType, string> = {
  free: 'topfreeapplications',
  paid: 'toppaidapplications',
  grossing: 'topgrossingapplications',
};

export function iosChartUrl(country: string, chart: ChartType, genre: number | null, limit = CHART_SIZE): string {
  const g = genre === null ? '' : `/genre=${genre}`;
  return `https://itunes.apple.com/${country}/rss/${IOS_FEED[chart]}/limit=${limit}${g}/json`;
}

const label = (v: unknown): string | null => {
  const l = (v as { label?: unknown } | undefined)?.label;
  return typeof l === 'string' && l ? l : null;
};

/** Parse an App Store RSS JSON feed into ordered items. */
export function parseIosChart(json: unknown): TopChartItem[] {
  const feed = (json as { feed?: { entry?: unknown } } | null)?.feed;
  if (!feed) throw new Error('App Store RSS: missing feed');
  // A feed with one entry returns an object instead of an array; with none, no key.
  const raw = feed.entry === undefined ? [] : Array.isArray(feed.entry) ? feed.entry : [feed.entry];
  const items: TopChartItem[] = [];
  for (const e of raw as Array<Record<string, unknown>>) {
    const id = (e.id as { attributes?: { 'im:id'?: unknown } } | undefined)?.attributes?.['im:id'];
    const name = label(e['im:name']);
    if (typeof id !== 'string' || !name) continue;
    const images = Array.isArray(e['im:image']) ? (e['im:image'] as unknown[]) : [];
    items.push({ id, name, developer: label(e['im:artist']), icon: label(images[images.length - 1]) });
  }
  return items;
}

export function parseAndroidChart(results: unknown): TopChartItem[] {
  if (!Array.isArray(results)) throw new Error('Google Play: list result is not an array');
  const items: TopChartItem[] = [];
  for (const r of results as Array<Record<string, unknown>>) {
    if (typeof r.appId !== 'string' || typeof r.title !== 'string') continue;
    items.push({
      id: r.appId,
      name: r.title,
      developer: typeof r.developer === 'string' ? r.developer : null,
      icon: typeof r.icon === 'string' ? r.icon : null,
    });
  }
  return items;
}

export async function fetchIosChart(job: ChartJob): Promise<TopChartItem[]> {
  const res = await fetchWithTimeout(iosChartUrl(job.country, job.chart, job.category.ios), 20_000, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    const msg = `App Store RSS HTTP ${res.status}`;
    if (isRetryableStatus(res.status)) throw new RetryableError(msg, res.status);
    throw new Error(msg);
  }
  try {
    return parseIosChart(JSON.parse(await res.text()));
  } catch (err) {
    throw new RetryableError(`App Store RSS: ${err instanceof Error ? err.message : String(err)}`);
  }
}

const ANDROID_COLLECTION: Record<ChartType, string> = { free: 'TOP_FREE', paid: 'TOP_PAID', grossing: 'GROSSING' };

export function isMissingAndroidChart(err: unknown): boolean {
  return err instanceof Error && /fantasy-land\/map|reading 'map'/.test(err.message);
}

export async function fetchAndroidChart(job: ChartJob): Promise<TopChartItem[]> {
  try {
    const collection = (gplay.collection as unknown as Record<string, string>)[ANDROID_COLLECTION[job.chart]];
    const category = (gplay.category as unknown as Record<string, string>)[job.category.android];
    const results: unknown = await gplayCall((requestOptions) =>
      gplay.list({
        collection: collection as never,
        category: category as never,
        country: job.country,
        lang: 'en',
        num: CHART_SIZE,
        requestOptions,
      } as never),
    );
    return parseAndroidChart(results);
  } catch (err) {
    // Google Play does not publish some charts (often Top Paid in small
    // categories); the scraper then crashes while mapping an empty cluster.
    if (isMissingAndroidChart(err)) return [];
    throw new RetryableError(`Google Play list: ${err instanceof Error ? err.message : String(err)}`);
  }
}
