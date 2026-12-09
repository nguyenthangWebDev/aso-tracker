import type { Metadata } from 'next';
import { GuidesHubPage, guidesHubMetadata } from '@/views/guides';

export const metadata: Metadata = guidesHubMetadata();
export const revalidate = 86400;

export default function Guides() {
  return <GuidesHubPage />;
}
