import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { storeFromSlug } from '@aso/shared';
import { IdeasIndex, ideasIndexMetadata } from '@/views/ideas';

export const revalidate = 21600;
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ store: 'app-store' }, { store: 'google-play' }];
}

type Params = Promise<{ store: string }>;

export const metadata: Metadata = ideasIndexMetadata('en', 'android');

export default async function StoreIdeasPage({ params }: { params: Params }) {
  const platform = storeFromSlug((await params).store);
  if (!platform) notFound();
  if (platform === 'ios') permanentRedirect('/ideas');
  return <IdeasIndex platform="android" lang="en" />;
}
