import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { IdeasIndex, ideasIndexMetadata } from '@/views/ideas';

type Params = Promise<{ lang: string }>;

// Cached HTML; ideas are rescored weekly.
export const revalidate = 21600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return ideasIndexMetadata(routeLocale((await params).lang), 'ios');
}

export default async function LocalizedIdeasPage({ params }: { params: Params }) {
  return <IdeasIndex platform="ios" lang={routeLocale((await params).lang)} />;
}
