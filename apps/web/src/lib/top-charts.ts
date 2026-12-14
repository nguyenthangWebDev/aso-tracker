import { cache } from 'react';
import 'server-only';
import {
  CHART_COUNTRIES,
  chartPath,
  getChartCategory,
  isChartType,
  type ChartCategory,
  type ChartType,
  type PlatformValue,
  type TopChartItem,
} from '@aso/shared';
import { lp, type Locale } from '@/i18n/config';
import { createPublicClient } from './supabase/public';
import { MIN_INDEXED_CHART_ITEMS } from './seo-index';

export interface ChartSelection {
  platform: PlatformValue;
  country: string;
  category: ChartCategory;
  chart: ChartType;
  /** show the full top 100 instead of the top 20 preview */
  all: boolean;
}

export const CHART_PREVIEW = 20;

/** Read filters from the URL, falling back to sensible defaults. */
export function parseChartSelection(sp: Record<string, string | string[] | undefined>): ChartSelection {
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : undefined);
  const country = one('country');
  const chart = one('chart');
  return {
    platform: one('store') === 'android' ? 'android' : 'ios',
    country: country && CHART_COUNTRIES.includes(country) ? country : 'us',
    category: getChartCategory(one('cat')),
    chart: isChartType(chart) ? chart : 'free',
    all: one('all') === '1',
  };
}

/** The home teaser's selectors lead to the dedicated (cached) chart pages. */
export function chartHref(
  sel: ChartSelection,
  change: Partial<{ store: PlatformValue; country: string; cat: string; chart: ChartType }>,
  lang: Locale = 'en',
) {
  return lp(lang, chartPath(change.store ?? sel.platform, change.country ?? sel.country, change.cat ?? sel.category.id, change.chart ?? sel.chart));
}

export interface ChartData {
  items: TopChartItem[];
  previous: TopChartItem[] | null;
  checkedOn: string | null;
}

/** Latest chart for the selection + the one before it (for ▲▼). */
/**
 * Public pages are cached (ISR), so a failed query must THROW instead of
 * returning an empty chart: Next then keeps serving the previous good page
 * rather than caching an empty one for hours.
 */
export const getChart = cache(async function getChart(sel: ChartSelection): Promise<ChartData> {
  {
    const { data, error } = await createPublicClient()
      .from('top_charts')
      .select('checked_on, items')
      .eq('platform', sel.platform)
      .eq('country', sel.country)
      .eq('category', sel.category.id)
      .eq('chart', sel.chart)
      .order('checked_on', { ascending: false })
      .limit(2);
    if (error) throw new Error(`top_charts: ${error.message}`);
    if (!data || data.length === 0) return { items: [], previous: null, checkedOn: null };
    return { items: data[0]!.items, previous: data[1]?.items ?? null, checkedOn: data[0]!.checked_on };
  }
});

export interface ChartSummary {
  category: string;
  chart: ChartType;
  checked_on: string;
  items: TopChartItem[];
}

/**
 * Latest chart per (category, chart) for one store + country (country hub).
 * Only the latest day and only the first 3 entries are fetched (~1% of the data).
 */
export async function getCountryCharts(platform: PlatformValue, country: string): Promise<ChartSummary[]> {
  {
    const db = createPublicClient();
    const { data: latest, error: e1 } = await db
      .from('top_charts')
      .select('checked_on')
      .eq('platform', platform)
      .eq('country', country)
      .order('checked_on', { ascending: false })
      .limit(1);
    if (e1) throw new Error(`top_charts: ${e1.message}`);
    const day = latest?.[0]?.checked_on;
    if (!day) return [];
    const { data, error } = await db
      .from('top_charts')
      .select('category, chart, checked_on, i0:items->0, i1:items->1, i2:items->2')
      .eq('platform', platform)
      .eq('country', country)
      .eq('checked_on', day)
      .limit(100);
    if (error) throw new Error(`top_charts: ${error.message}`);
    type Row = { category: string; chart: ChartType; checked_on: string; i0: TopChartItem | null; i1: TopChartItem | null; i2: TopChartItem | null };
    return ((data ?? []) as unknown as Row[]).map((r) => ({
      category: r.category,
      chart: r.chart,
      checked_on: r.checked_on,
      items: [r.i0, r.i1, r.i2].filter((x): x is TopChartItem => Boolean(x)),
    }));
  }
}

/** Every (platform, country, category, chart) stored on the latest day — for the sitemap. */
export async function getAvailableCharts(): Promise<
  Array<{ platform: PlatformValue; country: string; category: string; chart: ChartType; checked_on: string; items: number }>
> {
  try {
    const db = createPublicClient();
    const { data: latest } = await db.from('top_charts').select('checked_on').order('checked_on', { ascending: false }).limit(1);
    const day = latest?.[0]?.checked_on;
    if (!day) return [];
    const { data } = await db
      .from('top_charts')
      .select('platform, country, category, chart, checked_on, i9:items->9')
      .eq('checked_on', day)
      .order('id')
      .limit(1000);
    type Row = { platform: PlatformValue; country: string; category: string; chart: ChartType; checked_on: string; i9: unknown };
    // Only "has at least 10 apps" matters (seo-index MIN_INDEXED_CHART_ITEMS), so the 10th entry is enough.
    return ((data ?? []) as unknown as Row[]).map(({ i9, ...r }) => ({ ...r, items: i9 ? MIN_INDEXED_CHART_ITEMS : 0 }));
  } catch {
    return [];
  }
}
