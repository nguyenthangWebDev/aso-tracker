import type { Metadata } from 'next';
import { Landing, landingMetadata } from '@/views/landing';

export const metadata: Metadata = landingMetadata('en');

// Cached HTML (ISR): the page is the same for everyone (sign-in state is
// resolved in the browser), so the Worker serves it without rendering.
export const revalidate = 21600;

export default function HomePage() {
  return <Landing lang="en" />;
}
