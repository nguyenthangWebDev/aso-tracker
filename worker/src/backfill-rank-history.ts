// One-off: seed app_rank_history from the top_charts days already stored.
import './env';
import type { TopChartItem } from '@aso/shared';
import { createAdminClient } from './supabase';

async function main() {
  const db = createAdminClient();
  const { data, error } = await db.from('top_charts').select('platform,country,chart,checked_on,items').eq('category', 'all').in('chart', ['free', 'grossing']);
  if (error) throw new Error(error.message);
  let n = 0;
  for (const r of data ?? []) {
    const rows = (r.items as TopChartItem[]).map((it, i) => ({ platform: r.platform, country: r.country, chart: r.chart as 'free' | 'grossing', app_id: it.id, checked_on: r.checked_on, rank: i + 1 }));
    const { error: e } = await db.from('app_rank_history').upsert(rows, { onConflict: 'platform,app_id,country,chart,checked_on' });
    if (e) throw new Error(e.message);
    n += rows.length;
  }
  console.log('rows', n);
}
main().catch((e) => { console.error(e); process.exit(1); });
