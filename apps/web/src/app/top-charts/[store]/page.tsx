import { redirectStore } from '@/views/top-charts-redirects';

/** /top-charts/app-store → the hub (people trimming the URL). */
export default async function StoreRedirect({ params }: { params: Promise<{ store: string }> }) {
  redirectStore('en', (await params).store);
}
