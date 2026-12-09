import type { Metadata } from 'next';
import { HelpPage, helpMetadata } from '@/views/help';

export const metadata: Metadata = helpMetadata('en');

// Static page (ISR); videos are static assets in public/videos/help.
export const revalidate = 86400;

export default function Help() {
  return <HelpPage lang="en" />;
}
