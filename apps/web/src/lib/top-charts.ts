import 'server-only';
import {
  CHART_COUNTRIES,
  getChartCategory,
  isChartType,
  type ChartCategory,
  type ChartType,
  type PlatformValue,
  type TopChartItem,
} from '@aso/shared';
import { createPublicClient } from './supabase/public';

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

export function chartHref(sel: ChartSelection, change: Partial<{ store: PlatformValue; country: string; cat: string; chart: ChartType; all: boolean }>) {
  const p = new URLSearchParams({
    store: change.store ?? sel.platform,
    country: change.country ?? sel.country,
    cat: change.cat ?? sel.category.id,
    chart: change.chart ?? sel.chart,
  });
  if (change.all ?? sel.all) p.set('all', '1');
  return `/?${p.toString()}#top-charts`;
}

export interface ChartData {
  items: TopChartItem[];
  previous: TopChartItem[] | null;
  checkedOn: string | null;
}

/** Latest chart for the selection + the one before it (for ▲▼). */
export async function getChart(sel: ChartSelection): Promise<ChartData> {
  try {
    const { data, error } = await createPublicClient()
      .from('top_charts')
      .select('checked_on, items')
      .eq('platform', sel.platform)
      .eq('country', sel.country)
      .eq('category', sel.category.id)
      .eq('chart', sel.chart)
      .order('checked_on', { ascending: false })
      .limit(2);
    if (error || !data || data.length === 0) return { items: [], previous: null, checkedOn: null };
    return { items: data[0]!.items, previous: data[1]?.items ?? null, checkedOn: data[0]!.checked_on };
  } catch {
    return { items: [], previous: null, checkedOn: null };
  }
}
