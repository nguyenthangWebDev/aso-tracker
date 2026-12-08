import { routeLocale } from '@/i18n/server';
import { redirectStore } from '@/views/top-charts-redirects';

/** /vi/top-charts/app-store → /vi/top-charts. */
export default async function StoreRedirect({ params }: { params: Promise<{ lang: string; store: string }> }) {
  const p = await params;
  redirectStore(routeLocale(p.lang), p.store);
}
