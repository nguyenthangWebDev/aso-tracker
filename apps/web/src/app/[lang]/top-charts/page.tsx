import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { TopChartsHub, topChartsHubMetadata } from '@/views/top-charts-hub';

type Params = Promise<{ lang: string }>;

// Cached HTML (ISR); charts are collected ~3×/day.
export const revalidate = 21600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return topChartsHubMetadata(routeLocale((await params).lang));
}

export default async function Page({ params }: { params: Params }) {
  return <TopChartsHub lang={routeLocale((await params).lang)} />;
}
