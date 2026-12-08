import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { storeFromSlug } from '@aso/shared';
import { lp } from '@/i18n/config';
import { routeLocale } from '@/i18n/server';
import { IdeasIndex, ideasIndexMetadata } from '@/views/ideas';

export const revalidate = 21600;
export const dynamicParams = false;
// The [lang] layout supplies the language params.
export function generateStaticParams() {
  return [{ store: 'app-store' }, { store: 'google-play' }];
}

type Params = Promise<{ lang: string; store: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return ideasIndexMetadata(routeLocale((await params).lang), 'android');
}

export default async function LocalizedStoreIdeasPage({ params }: { params: Params }) {
  const p = await params;
  const lang = routeLocale(p.lang);
  const platform = storeFromSlug(p.store);
  if (!platform) notFound();
  if (platform === 'ios') permanentRedirect(lp(lang, '/ideas'));
  return <IdeasIndex platform="android" lang={lang} />;
}
