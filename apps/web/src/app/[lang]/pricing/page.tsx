import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { PricingPage, pricingMetadata } from '@/views/pricing';

type Params = Promise<{ lang: string }>;

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return pricingMetadata(routeLocale((await params).lang));
}

export default async function LocalizedPricing({ params }: { params: Params }) {
  return <PricingPage lang={routeLocale((await params).lang)} />;
}
