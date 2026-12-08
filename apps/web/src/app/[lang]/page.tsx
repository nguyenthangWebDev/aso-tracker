import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { Landing, landingMetadata } from '@/views/landing';

type Params = Promise<{ lang: string }>;

// Cached HTML (ISR): same for everyone; the [lang] layout supplies the language params.
export const revalidate = 21600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return landingMetadata(routeLocale((await params).lang));
}

export default async function LocalizedHomePage({ params }: { params: Params }) {
  return <Landing lang={routeLocale((await params).lang)} />;
}
