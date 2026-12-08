import 'server-only';
import type { PlatformValue } from '@aso/shared';
import { createPublicClient } from './supabase/public';
import type { IdeaCard } from '@/components/ideas-browser';

/** Compact idea cards for the list page. Throws on DB errors so ISR keeps the last good page. */
export async function loadIdeaCards(platform: PlatformValue): Promise<{ cards: IdeaCard[]; updated: string | null }> {
  const { data, error } = await createPublicClient()
    .from('app_ideas')
    .select('id, keyword, category, pitch, score, reasons:metrics->reasons, top_apps, checked_on')
    .eq('platform', platform)
    .eq('country', 'us')
    .order('score', { ascending: false })
    .limit(200);
  if (error) throw new Error(`app_ideas: ${error.message}`);
  type Row = { id: string; keyword: string; category: string; pitch: string; score: number; reasons: string[] | null; top_apps: Array<{ id: string; name: string; icon: string | null }>; checked_on: string };
  const rows = (data ?? []) as unknown as Row[];
  return {
    updated: rows[0]?.checked_on ?? null,
    cards: rows.map((r) => ({
      id: r.id,
      keyword: r.keyword,
      category: r.category,
      pitch: r.pitch,
      score: r.score,
      reasons: r.reasons ?? [],
      competitors: r.top_apps.length,
      icons: r.top_apps.slice(0, 5).map((a) => ({ id: a.id, name: a.name, icon: a.icon })),
    })),
  };
}
