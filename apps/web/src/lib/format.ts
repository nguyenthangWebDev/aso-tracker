export const SERIES_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'] as const;

export function seriesColor(index: number): string {
  return SERIES_COLORS[index] ?? '#a1a1aa';
}

export type RankDelta =
  | { kind: 'up' | 'down'; amount: number }
  | { kind: 'same' }
  | { kind: 'new' }
  | { kind: 'lost' }
  | { kind: 'none' };

/** Change between previous and latest rank (positive = better). */
export function rankDelta(prev: number | null | undefined, latest: number | null | undefined, hasPrev: boolean): RankDelta {
  if (!hasPrev) return { kind: 'none' };
  if (prev == null && latest == null) return { kind: 'none' };
  if (prev == null) return { kind: 'new' };
  if (latest == null) return { kind: 'lost' };
  if (prev === latest) return { kind: 'same' };
  return prev > latest ? { kind: 'up', amount: prev - latest } : { kind: 'down', amount: latest - prev };
}

/** Continuous list of UTC days, inclusive. */
export function dayRange(from: string, to: string): string[] {
  const out: string[] = [];
  const d = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  while (d <= end) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}
