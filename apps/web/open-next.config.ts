import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import kvIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache';
import memoryQueue from '@opennextjs/cloudflare/overrides/queue/memory-queue';

// Public pages are ISR: their HTML is kept in KV (binding NEXT_INC_CACHE_KV) and,
// with cache interception, served without booting the Next renderer — this is
// what keeps requests under the Workers Free 10 ms CPU limit.
// KV Free allows 1,000 writes/day: keep `revalidate` values on pages generous.
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
  enableCacheInterception: true,
});
