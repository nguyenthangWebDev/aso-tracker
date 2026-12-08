import { notFound, redirect } from 'next/navigation';
import { chartCategoryFromSlug, chartCountryFromSlug, chartPath, storeFromSlug } from '@aso/shared';

/** /top-charts/<store>/<country>/<category> → its Top Free chart. */
export default async function CategoryRedirect({ params }: { params: Promise<{ store: string; country: string; category: string }> }) {
  const p = await params;
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  const category = chartCategoryFromSlug(p.category);
  if (!platform || !country || !category) notFound();
  redirect(chartPath(platform, country, category.id, 'free'));
}
