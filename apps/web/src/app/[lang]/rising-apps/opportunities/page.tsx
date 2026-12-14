import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { OpportunitiesPage, opportunitiesMetadata } from '@/views/rising-opportunities';

type Params = Promise<{ lang: string }>;

export const revalidate = 21600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return opportunitiesMetadata(routeLocale((await params).lang));
}

export default async function LocalizedOpportunities({ params }: { params: Params }) {
  return <OpportunitiesPage lang={routeLocale((await params).lang)} />;
}
