import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { storeFromSlug } from '@aso/shared';
import { IdeasIndex } from '@/components/ideas-index';

export const revalidate = 21600;
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ store: 'app-store' }, { store: 'google-play' }];
}

type Params = Promise<{ store: string }>;

export const metadata: Metadata = {
  title: 'Google Play app ideas with real demand',
  description:
    'Scored Android app ideas for indie developers: Google Play niches with proven demand, weak competitors and room for newcomers. Updated weekly.',
  alternates: { canonical: '/ideas/google-play' },
};

export default async function StoreIdeasPage({ params }: { params: Params }) {
  const platform = storeFromSlug((await params).store);
  if (!platform) notFound();
  if (platform === 'ios') permanentRedirect('/ideas');
  return <IdeasIndex platform="android" />;
}
