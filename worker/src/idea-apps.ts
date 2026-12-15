// Competitor apps listed on the /ideas pages, so each of them gets an app page too (the idea pages link to it).
import type { PlatformValue } from '@aso/shared';
import { createAdminClient } from './supabase';

export async function ideaAppIds(db: ReturnType<typeof createAdminClient>, platform: PlatformValue): Promise<string[]> {
  const { data, error } = await db.from('app_ideas').select('top_apps').eq('platform', platform);
  if (error) throw new Error(`DB read app_ideas: ${error.message}`);
  const ids = new Set<string>();
  for (const row of data ?? []) for (const a of (row.top_apps ?? []) as { id?: unknown }[]) if (typeof a?.id === 'string' && a.id) ids.add(a.id);
  return [...ids];
}
