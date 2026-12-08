import type { Metadata } from 'next';
import { ChartPage, chartPageMetadata, type ChartPageParams } from '@/views/chart-page';

type Params = Promise<ChartPageParams>;

// Cached HTML (ISR). Charts are collected ~3×/day; 12h keeps KV writes low.
export const revalidate = 86400; // KV free tier: ~1 write per page per day
export function generateStaticParams() {
  return []; // rendered on first visit, then served from the cache
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return chartPageMetadata('en', await params);
}

export default async function Page({ params }: { params: Params }) {
  return <ChartPage lang="en" params={await params} />;
}
