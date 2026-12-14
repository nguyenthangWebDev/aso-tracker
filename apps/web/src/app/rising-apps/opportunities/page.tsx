import type { Metadata } from 'next';
import { OpportunitiesPage, opportunitiesMetadata } from '@/views/rising-opportunities';

export const metadata: Metadata = opportunitiesMetadata();
export const revalidate = 21600;

export default function Opportunities() {
  return <OpportunitiesPage />;
}
