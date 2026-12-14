import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { routeLocale } from '@/i18n/server';
import { getAppDetail } from '@/lib/play-apps';
import { RisingDetailPage, risingDetailMetadata, storeFromSlug } from '@/views/rising-detail';

type Params = Promise<{ lang: string; store: string; id: string }>;

export const revalidate = 43200;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, store: slug, id } = await params;
  const store = storeFromSlug(slug);
  if (!store) return {};
  return risingDetailMetadata(routeLocale(lang), await getAppDetail(store, id), store, id);
}

export default async function LocalizedRisingApp({ params }: { params: Params }) {
  const { lang, store: slug, id } = await params;
  const store = storeFromSlug(slug);
  if (!store) notFound();
  const d = await getAppDetail(store, id);
  if (!d) notFound();
  return <RisingDetailPage d={d} lang={routeLocale(lang)} />;
}
