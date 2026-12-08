import type { Metadata } from 'next';
import { IdeasIndex, ideasIndexMetadata } from '@/views/ideas';

export const metadata: Metadata = ideasIndexMetadata('en', 'ios');

// Cached HTML; ideas are rescored weekly.
export const revalidate = 21600;

export default function IdeasPage() {
  return <IdeasIndex platform="ios" lang="en" />;
}
