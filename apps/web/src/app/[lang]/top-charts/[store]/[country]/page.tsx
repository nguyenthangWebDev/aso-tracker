import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { CountryCharts, countryChartsMetadata, type CountryChartsParams } from '@/views/country-charts';

type Params = Promise<CountryChartsParams & { lang: string }>;

// Cached HTML (ISR); charts are collected ~3×/day.
export const revalidate = 21600;
export function generateStaticParams() {
  return []; // the [lang] layout provides lang; pages render on first visit
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await params;
  return countryChartsMetadata(routeLocale(p.lang), p);
}

export default async function Page({ params }: { params: Params }) {
  const p = await params;
  return <CountryCharts lang={routeLocale(p.lang)} params={p} />;
}
