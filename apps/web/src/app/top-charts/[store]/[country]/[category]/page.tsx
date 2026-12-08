import { redirectCategory } from '@/views/top-charts-redirects';

/** /top-charts/<store>/<country>/<category> → its Top Free chart. */
export default async function CategoryRedirect({ params }: { params: Promise<{ store: string; country: string; category: string }> }) {
  redirectCategory('en', await params);
}
