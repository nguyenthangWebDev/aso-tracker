// Weekly "App ideas" job: score every seed niche on both stores.

import './env';
import { IDEA_COUNTRIES, IDEA_SEEDS, scoreNiche, type NicheApp, type PlatformValue } from '@aso/shared';
import { createAdminClient } from './supabase';
import { RateLimiter, withRetry } from './rate-limit';
import { fetchAndroidApp, fetchIosNiche, searchAndroidIds } from './ideas';

const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);

async function main() {
  const started = Date.now();
  const db = createAdminClient();
  const limit = {
    ios: new RateLimiter(Number(process.env.IOS_INTERVAL_MS ?? 3500)),
    android: new RateLimiter(Number(process.env.ANDROID_INTERVAL_MS ?? 2000)),
  };
  const stats = { saved: 0, errors: 0 };

  const collect: Record<PlatformValue, (term: string, cc: string) => Promise<NicheApp[]>> = {
    ios: (term, cc) => withRetry(() => limit.ios.schedule(() => fetchIosNiche(term, cc))),
    android: async (term, cc) => {
      const ids = await withRetry(() => limit.android.schedule(() => searchAndroidIds(term, cc)));
      const apps: NicheApp[] = [];
      for (const id of ids) {
        const a = await withRetry(() => limit.android.schedule(() => fetchAndroidApp(id, cc)));
        if (a) apps.push(a);
      }
      return apps;
    },
  };

  const run = async (platform: PlatformValue) => {
    for (const country of IDEA_COUNTRIES)
      for (const seed of IDEA_SEEDS) {
        let apps: NicheApp[];
        try {
          apps = await collect[platform](seed.keyword, country);
        } catch (err) {
          stats.errors++;
          log(`[${platform}] FAILED ${seed.keyword}:`, err instanceof Error ? err.message : err);
          continue;
        }
        if (apps.length === 0 || (platform === 'android' && apps.length < 3)) {
          // A transient empty store response must not overwrite last week's data.
          stats.errors++;
          log(`[${platform}] EMPTY ${seed.keyword} — keeping previous snapshot`);
          continue;
        }
        const { score, metrics, reasons } = scoreNiche(apps);
        const { error } = await db.from('app_ideas').upsert(
          {
            platform,
            country,
            keyword: seed.keyword,
            category: seed.category,
            pitch: seed.pitch,
            score,
            metrics: { ...metrics, reasons },
            top_apps: apps,
            checked_on: new Date().toISOString().slice(0, 10),
          },
          { onConflict: 'platform,country,keyword' },
        );
        if (error) throw new Error(`DB upsert app_ideas: ${error.message}`);
        stats.saved++;
      }
  };
  await Promise.all([run('ios'), run('android')]);

  // Drop niches that were removed from the seed list.
  const keep = IDEA_SEEDS.map((s) => s.keyword);
  const { error: delErr } = await db
    .from('app_ideas')
    .delete()
    .not('keyword', 'in', `(${keep.map((k) => `"${k.replace(/"/g, '')}"`).join(',')})`);
  if (delErr) throw new Error(`DB prune app_ideas: ${delErr.message}`);

  log(`done in ${((Date.now() - started) / 60_000).toFixed(1)} min — saved=${stats.saved} errors=${stats.errors} requests(ios=${limit.ios.requests}, android=${limit.android.requests})`);
}

main().catch((err) => {
  console.error(new Date().toISOString(), 'JOB FAILED:', err);
  process.exit(1);
});
