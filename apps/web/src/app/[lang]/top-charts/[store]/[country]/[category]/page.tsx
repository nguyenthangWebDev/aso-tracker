import { routeLocale } from '@/i18n/server';
import { redirectCategory } from '@/views/top-charts-redirects';

/** /vi/top-charts/<store>/<country>/<category> → its Top Free chart. */
export default async function CategoryRedirect({
  params,
}: {
  params: Promise<{ lang: string; store: string; country: string; category: string }>;
}) {
  const p = await params;
  redirectCategory(routeLocale(p.lang), p);
}
