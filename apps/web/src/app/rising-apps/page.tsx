import type { Metadata } from 'next';
import { RisingPage, risingMetadata } from '@/views/rising';

export const metadata: Metadata = risingMetadata('en');
export const revalidate = 21600;

export default function RisingApps() {
  return <RisingPage lang="en" />;
}
