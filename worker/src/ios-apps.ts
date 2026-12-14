// Pure helpers for the App Store rising-apps job (no network).
import { iosDetails, parseIosReleased, type IosAppRow } from '@aso/shared';

const str = (v: unknown) => (typeof v === 'string' && v ? v : null);

/** iTunes lookup result → row. Null when it is not an app with a name. */
export function toIosRow(raw: unknown, today: string): Omit<IosAppRow, 'first_seen' | 'pain' | 'pain_checked_on' | 'iap'> | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.trackId === 'number' || typeof r.trackId === 'string' ? String(r.trackId) : null;
  const name = str(r.trackName);
  if (!id || !/^\d{3,15}$/.test(id) || !name) return null;
  const icon = str(r.artworkUrl100) ?? str(r.artworkUrl512) ?? str(r.artworkUrl60);
  const score = typeof r.averageUserRating === 'number' && r.averageUserRating >= 0 && r.averageUserRating <= 5 ? Math.round(r.averageUserRating * 100) / 100 : null;
  const ratings = typeof r.userRatingCount === 'number' && Number.isFinite(r.userRatingCount) ? Math.max(0, Math.round(r.userRatingCount)) : 0;
  return {
    app_id: id,
    name: name.slice(0, 200),
    developer: (str(r.artistName) ?? str(r.sellerName))?.slice(0, 200) ?? null,
    icon: icon && icon.startsWith('https://') ? icon : null,
    genre: str(r.primaryGenreName),
    released: parseIosReleased(r.releaseDate),
    ratings,
    score,
    free: !(typeof r.price === 'number' && r.price > 0),
    last_checked: today,
    details: iosDetails(r),
  };
}

/** Review texts of 1–2 star entries from an iTunes customer-reviews RSS (JSON) page. */
export function lowStarTexts(json: unknown): string[] {
  const entries = (json as { feed?: { entry?: unknown } } | null)?.feed?.entry;
  const list = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const out: string[] = [];
  for (const e of list as Record<string, { label?: unknown } | undefined>[]) {
    const rating = Number(e?.['im:rating']?.label);
    const text = e?.content?.label;
    if (rating >= 1 && rating <= 2 && typeof text === 'string' && text.trim()) out.push(text);
  }
  return out;
}
