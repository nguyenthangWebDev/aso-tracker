import { notFound, redirect } from 'next/navigation';
import { chartCategoryFromSlug, chartCountryFromSlug, chartPath, storeFromSlug } from '@aso/shared';
import { lp, type Locale } from '@/i18n/config';

/** /top-charts/app-store → the hub (people trimming the URL). */
export function redirectStore(lang: Locale, store: string): never {
  if (!storeFromSlug(store)) notFound();
  redirect(lp(lang, '/top-charts'));
}

/** /top-charts/<store>/<country>/<category> → its Top Free chart. */
export function redirectCategory(lang: Locale, p: { store: string; country: string; category: string }): never {
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  const category = chartCategoryFromSlug(p.category);
  if (!platform || !country || !category) notFound();
  redirect(lp(lang, chartPath(platform, country, category.id, 'free')));
}
