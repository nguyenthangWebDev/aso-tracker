import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { RisingPage, risingMetadata } from '@/views/rising';

type Params = Promise<{ lang: string }>;

export const revalidate = 21600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return risingMetadata(routeLocale((await params).lang));
}

export default async function LocalizedRising({ params }: { params: Params }) {
  return <RisingPage lang={routeLocale((await params).lang)} />;
}
