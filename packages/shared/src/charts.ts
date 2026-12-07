// Top charts configuration shared by the worker (fetch) and web (filters).

export type ChartType = 'free' | 'paid' | 'grossing';

export const CHART_TYPES: ReadonlyArray<{ id: ChartType; label: string }> = [
  { id: 'free', label: 'Top Free' },
  { id: 'paid', label: 'Top Paid' },
  { id: 'grossing', label: 'Top Grossing' },
];

export interface ChartCategory {
  /** our id, used in URLs and the DB */
  id: string;
  label: string;
  /** App Store genre id; null = all apps (no genre filter) */
  ios: number | null;
  /** google-play-scraper category key */
  android: string;
}

export const CHART_CATEGORIES: readonly ChartCategory[] = [
  { id: 'all', label: 'All apps', ios: null, android: 'APPLICATION' },
  { id: 'games', label: 'Games', ios: 6014, android: 'GAME' },
  { id: 'productivity', label: 'Productivity', ios: 6007, android: 'PRODUCTIVITY' },
  { id: 'health-fitness', label: 'Health & Fitness', ios: 6013, android: 'HEALTH_AND_FITNESS' },
  { id: 'finance', label: 'Finance', ios: 6015, android: 'FINANCE' },
  { id: 'education', label: 'Education', ios: 6017, android: 'EDUCATION' },
  { id: 'photo-video', label: 'Photo & Video', ios: 6008, android: 'PHOTOGRAPHY' },
  { id: 'social', label: 'Social', ios: 6005, android: 'SOCIAL' },
  { id: 'entertainment', label: 'Entertainment', ios: 6016, android: 'ENTERTAINMENT' },
  { id: 'lifestyle', label: 'Lifestyle', ios: 6012, android: 'LIFESTYLE' },
  { id: 'business', label: 'Business', ios: 6000, android: 'BUSINESS' },
  { id: 'utilities', label: 'Utilities', ios: 6002, android: 'TOOLS' },
];

/** Storefronts we collect charts for (keeps daily requests and DB size small). */
export const CHART_COUNTRIES: readonly string[] = ['us', 'gb', 'de', 'jp', 'kr', 'br', 'in', 'vn'];

export const CHART_SIZE = 100;

/** Days of chart history kept in the DB (today + yesterday are needed for ▲▼). */
export const CHART_RETENTION_DAYS = 3;

export interface TopChartItem {
  /** store id: iOS numeric id or Android package */
  id: string;
  name: string;
  developer: string | null;
  icon: string | null;
}

export function isChartType(v: unknown): v is ChartType {
  return v === 'free' || v === 'paid' || v === 'grossing';
}

export function getChartCategory(id: string | null | undefined): ChartCategory {
  return CHART_CATEGORIES.find((c) => c.id === id) ?? CHART_CATEGORIES[0]!;
}

export type Movement = { kind: 'up' | 'down'; by: number } | { kind: 'same' } | { kind: 'new' } | { kind: 'unknown' };

/** Compare today's position (1-based) with yesterday's list. */
export function chartMovement(id: string, position: number, previous: readonly TopChartItem[] | null): Movement {
  if (!previous) return { kind: 'unknown' };
  const idx = previous.findIndex((p) => p.id === id);
  if (idx < 0) return { kind: 'new' };
  const prev = idx + 1;
  if (prev === position) return { kind: 'same' };
  return prev > position ? { kind: 'up', by: prev - position } : { kind: 'down', by: position - prev };
}
