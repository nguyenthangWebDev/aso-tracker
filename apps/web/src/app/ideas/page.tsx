import type { Metadata } from 'next';
import { IdeasIndex } from '@/components/ideas-index';

export const metadata: Metadata = {
  title: 'App ideas with real demand',
  description:
    'Scored app ideas for indie developers: niches on the App Store and Google Play with proven demand, weak competitors and room for newcomers. Updated weekly.',
  alternates: { canonical: '/ideas' },
};

// Cached HTML; ideas are rescored weekly.
export const revalidate = 21600;

export default function IdeasPage() {
  return <IdeasIndex platform="ios" />;
}
