import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { IdeaDetail, ideaMetadata } from '@/views/idea-detail';

type Params = Promise<{ lang: string; store: string; slug: string }>;

// Cached HTML (ISR); ideas are rescored weekly. Errors throw so the cache keeps the last good page.
export const revalidate = 259200; // ideas are rescored weekly
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, ...rest } = await params;
  return ideaMetadata(routeLocale(lang), rest);
}

export default async function LocalizedIdeaPage({ params }: { params: Params }) {
  const { lang, ...rest } = await params;
  return <IdeaDetail lang={routeLocale(lang)} params={rest} />;
}
