// Daily top-charts job (GitHub Actions). Separate from the rank check so a
// slow or failing chart fetch never delays keyword ranks.

import './env';
import { addDays, CHART_RETENTION_DAYS, utcToday, type TopChartItem } from '@aso/shared';
import { createAdminClient } from './supabase';
import { RateLimiter, withRetry } from './rate-limit';
import { fetchAndroidChart, fetchIosChart, planChartJobs, type ChartJob } from './charts';

const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);

async function main() {
  const started = Date.now();
  const deadline = started + Number(process.env.MAX_RUNTIME_MINUTES ?? 60) * 60_000;
  const today = utcToday();
  const db = createAdminClient();
  const stats = { charts: 0, skipped: 0, errors: 0, empty: 0 };

  // Skip charts already stored today (re-run safety).
  const { data: done, error } = await db
    .from('top_charts')
    .select('platform, country, category, chart')
    .eq('checked_on', today);
  if (error) throw new Error(`DB read top_charts: ${error.message}`);
  const key = (j: { platform: string; country: string; category: string; chart: string }) =>
    `${j.platform}|${j.country}|${j.category}|${j.chart}`;
  const doneSet = new Set((done ?? []).map(key));

  const jobs = planChartJobs().filter((j) => {
    const skip = process.env.FORCE !== '1' && doneSet.has(key({ ...j, category: j.category.id }));
    if (skip) stats.skipped++;
    return !skip;
  });
  log(`top charts for ${today}: ${jobs.length} to fetch, ${stats.skipped} already done`);

  const limiters = {
    ios: new RateLimiter(Number(process.env.IOS_INTERVAL_MS ?? 3500)),
    android: new RateLimiter(Number(process.env.ANDROID_INTERVAL_MS ?? 2000)),
  };
  const fetchers = { ios: fetchIosChart, android: fetchAndroidChart };

  const run = async (platform: 'ios' | 'android') => {
    for (const job of jobs.filter((j) => j.platform === platform)) {
      if (Date.now() > deadline) {
        log(`[${platform}] runtime budget reached`);
        return;
      }
      let items: TopChartItem[];
      try {
        items = await withRetry(() => limiters[platform].schedule(() => fetchers[platform](job)), {
          onRetry: (e, n, d) => log(`[${platform}] retry ${n} ${describe(job)} in ${d / 1000}s:`, e instanceof Error ? e.message : e),
        });
      } catch (err) {
        stats.errors++;
        log(`[${platform}] FAILED ${describe(job)}:`, err instanceof Error ? err.message : err);
        continue;
      }
      if (items.length === 0) {
        stats.empty++; // e.g. no paid chart in some storefronts — store nothing
        continue;
      }
      const { error: upErr } = await db.from('top_charts').upsert(
        {
          platform,
          country: job.country,
          category: job.category.id,
          chart: job.chart,
          checked_on: today,
          items,
        },
        { onConflict: 'platform,country,category,chart,checked_on' },
      );
      if (upErr) throw new Error(`DB upsert top_charts: ${upErr.message}`);
      stats.charts++;
      if (job.category.id === 'all' && (job.chart === 'free' || job.chart === 'grossing')) {
        const rows = items.map((it, i) => ({ platform, country: job.country, chart: job.chart as 'free' | 'grossing', app_id: it.id, checked_on: today, rank: i + 1 }));
        const { error: hErr } = await db.from('app_rank_history').upsert(rows, { onConflict: 'platform,app_id,country,chart,checked_on' });
        if (hErr) throw new Error(`DB upsert app_rank_history: ${hErr.message}`);
      }
    }
  };
  await Promise.all([run('ios'), run('android')]);

  const { error: delErr } = await db
    .from('top_charts')
    .delete()
    .lt('checked_on', addDays(today, -(CHART_RETENTION_DAYS - 1)));
  if (delErr) throw new Error(`DB prune top_charts: ${delErr.message}`);

  const { error: histErr } = await db.from('app_rank_history').delete().lt('checked_on', addDays(today, -RANK_HISTORY_DAYS));
  if (histErr) throw new Error(`DB prune app_rank_history: ${histErr.message}`);

  log(
    `done in ${((Date.now() - started) / 60_000).toFixed(1)} min — charts=${stats.charts} empty=${stats.empty} ` +
      `errors=${stats.errors} skipped=${stats.skipped} requests(ios=${limiters.ios.requests}, android=${limiters.android.requests})`,
  );
}

/** How long daily positions are kept for the rank history chart. */
const RANK_HISTORY_DAYS = 60;

function describe(j: ChartJob) {
  return `${j.country}/${j.category.id}/${j.chart}`;
}

main().catch((err) => {
  console.error(new Date().toISOString(), 'JOB FAILED:', err);
  process.exit(1);
});
