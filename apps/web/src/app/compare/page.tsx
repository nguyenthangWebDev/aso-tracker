import type { Metadata } from 'next';
import { CompareHubPage, compareHubMetadata } from '@/views/compare';

export const metadata: Metadata = compareHubMetadata();
export const revalidate = 86400;

export default function Compare() {
  return <CompareHubPage />;
}
