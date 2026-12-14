import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAppDetail } from '@/lib/play-apps';
import { RisingDetailPage, risingDetailMetadata, storeFromSlug } from '@/views/rising-detail';

type Params = Promise<{ store: string; id: string }>;

export const revalidate = 43200;

// Rendered on first visit, then cached (KV writes are limited on the free plan).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { store: slug, id } = await params;
  const store = storeFromSlug(slug);
  if (!store) return {};
  return risingDetailMetadata('en', await getAppDetail(store, id), store, id);
}

export default async function RisingApp({ params }: { params: Params }) {
  const { store: slug, id } = await params;
  const store = storeFromSlug(slug);
  if (!store) notFound();
  const d = await getAppDetail(store, id);
  if (!d) notFound();
  return <RisingDetailPage d={d} lang="en" />;
}
