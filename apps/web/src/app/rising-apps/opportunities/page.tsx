import type { Metadata } from 'next';
import { OpportunitiesPage, opportunitiesMetadata } from '@/views/rising-opportunities';

export const metadata: Metadata = opportunitiesMetadata('en');
export const revalidate = 21600;

export default function Opportunities() {
  return <OpportunitiesPage lang="en" />;
}
