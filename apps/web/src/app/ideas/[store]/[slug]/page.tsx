import type { Metadata } from 'next';
import { IdeaDetail, ideaMetadata } from '@/views/idea-detail';

type Params = Promise<{ store: string; slug: string }>;

// Cached HTML (ISR); ideas are rescored weekly. Errors throw so the cache keeps the last good page.
export const revalidate = 259200; // ideas are rescored weekly
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return ideaMetadata('en', await params);
}

export default async function IdeaPage({ params }: { params: Params }) {
  return <IdeaDetail lang="en" params={await params} />;
}
