import 'server-only';
import { scoreParts, type IdeaMetrics, type PlatformValue } from '@aso/shared';
import { createPublicClient } from './supabase/public';
import { fmt } from '@/i18n/config';
import { localizeReason, type Messages } from '@/i18n/messages';

/** Raw idea card as stored (English reasons / pitch). */
export interface IdeaCard {
  id: string;
  keyword: string;
  category: string;
  pitch: string;
  score: number;
  /** Score breakdown (demand / newcomers / quality / neglect). */
  parts: Array<{ key: string; value: number; max: number }>;
  competitors: number;
  icons: Array<{ id: string; name: string; icon: string | null }>;
}

/** Reasons that count against a niche (shown with a warning icon). Tested on the English sentence. */
export function isNegativeReason(reason: string): boolean {
  return /entrenched|well rated|Small niche/.test(reason);
}

/** English reason sentences → { text in the page language, negative }. */
export function localizeReasons(reasons: readonly string[], m: Messages): Array<{ text: string; negative: boolean }> {
  return reasons.map((r) => ({ text: localizeReason(r, m.common.reasons, fmt), negative: isNegativeReason(r) }));
}

/** Compact idea cards for the list page. Throws on DB errors so ISR keeps the last good page. */
export async function loadIdeaCards(platform: PlatformValue): Promise<{ cards: IdeaCard[]; updated: string | null }> {
  const { data, error } = await createPublicClient()
    .from('app_ideas')
    .select('id, keyword, category, pitch, score, metrics, top_apps, checked_on')
    .eq('platform', platform)
    .eq('country', 'us')
    .order('score', { ascending: false })
    .limit(200);
  if (error) throw new Error(`app_ideas: ${error.message}`);
  type Row = { id: string; keyword: string; category: string; pitch: string; score: number; metrics: IdeaMetrics; top_apps: Array<{ id: string; name: string; icon: string | null }>; checked_on: string };
  const rows = (data ?? []) as unknown as Row[];
  return {
    updated: rows[0]?.checked_on ?? null,
    cards: rows.map((r) => ({
      id: r.id,
      keyword: r.keyword,
      category: r.category,
      pitch: r.pitch,
      score: r.score,
      parts: scoreParts(r.metrics).map(({ key, value, max }) => ({ key, value, max })),
      competitors: r.top_apps.length,
      icons: r.top_apps.slice(0, 5).map((a) => ({ id: a.id, name: a.name, icon: a.icon })),
    })),
  };
}
