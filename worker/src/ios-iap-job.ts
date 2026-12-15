// App Store in-app purchase lists (title + price) from the public app pages, for the app detail page.
// The page is ~900 KB, so only the best-known apps without a list are fetched per run (IOS_IAP_MAX, default 150).

import './env';
import { deepClean, parseAppStoreIap, utcToday, addDays } from '@aso/shared';
import { createAdminClient } from './supabase';
import { RateLimiter, RetryableError, fetchWithTimeout, isRetryableStatus, withRetry } from './rate-limit';

const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);
const UA = 'Mozilla/5.0 (compatible; ASOTrackerBot/1.0)';
const MAX = Number(process.env.IOS_IAP_MAX ?? 150);
/** Re-check an app's list after this many days. */
const REFRESH_DAYS = 45;

async function getPage(id: string): Promise<string | null> {
  const res = await fetchWithTimeout(`https://apps.apple.com/us/app/id${id}`, 30_000, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US' } });
  if (res.status === 404) return null; // not sold in the US store
  if (!res.ok) {
    if (isRetryableStatus(res.status)) throw new RetryableError(`App Store HTTP ${res.status}`, res.status);
    throw new Error(`App Store HTTP ${res.status}`);
  }
  return res.text();
}

async function main() {
  const started = Date.now();
  const deadline = started + Number(process.env.MAX_RUNTIME_MINUTES ?? 30) * 60_000;
  const today = utcToday();
  const db = createAdminClient();
  const limiter = new RateLimiter(Number(process.env.IOS_IAP_INTERVAL_MS ?? 2500));
  const { data, error } = await db
    .from('ios_apps')
    .select('app_id, iap')
    .not('details', 'is', null)
    .or(`iap.is.null,iap->>checked_on.lt.${addDays(today, -REFRESH_DAYS)}`)
    .order('ratings', { ascending: false })
    .limit(MAX);
  if (error) throw new Error(`DB read ios_apps: ${error.message}`);
  const stats = { checked: 0, withIap: 0, errors: 0 };
  for (const row of data ?? []) {
    if (Date.now() > deadline) break;
    try {
      const html = await withRetry(() => limiter.schedule(() => getPage(row.app_id)), {
        onRetry: (e, n, d) => log(`retry ${n} ${row.app_id} in ${d / 1000}s:`, e instanceof Error ? e.message : e),
      });
      const items = html ? parseAppStoreIap(html) : [];
      const { error: uErr } = await db.from('ios_apps').update({ iap: deepClean({ checked_on: today, items }) }).eq('app_id', row.app_id);
      if (uErr) throw new Error(`DB update iap: ${uErr.message}`);
      stats.checked++;
      if (items.length) stats.withIap++;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('DB ')) throw err;
      stats.errors++;
      log(`FAILED ${row.app_id}:`, err instanceof Error ? err.message : err);
    }
  }
  log(`ios iap done in ${((Date.now() - started) / 60_000).toFixed(1)} min — ${JSON.stringify(stats)}`);
}

main().catch((err) => {
  console.error(new Date().toISOString(), 'JOB FAILED:', err);
  process.exit(1);
});
