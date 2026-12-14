import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PREFIXED_LOCALES } from '@/i18n/config';
import { routeLocale } from '@/i18n/server';
import { RisingPage, risingMetadata } from '@/views/rising';

type Params = Promise<{ lang: string; store: string }>;

export const revalidate = 21600;
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((lang) => ({ lang, store: 'app-store' }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return risingMetadata(routeLocale((await params).lang), 'ios');
}

export default async function LocalizedRisingAppStore({ params }: { params: Params }) {
  const { lang, store } = await params;
  if (store !== 'app-store') notFound();
  return <RisingPage lang={routeLocale(lang)} store="ios" />;
}
