import type { Metadata } from 'next';
import { CountryCharts, countryChartsMetadata, type CountryChartsParams } from '@/views/country-charts';

type Params = Promise<CountryChartsParams>;

// Cached HTML (ISR); charts are collected ~3×/day.
export const revalidate = 43200;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return countryChartsMetadata('en', await params);
}

export default async function Page({ params }: { params: Params }) {
  return <CountryCharts lang="en" params={await params} />;
}
