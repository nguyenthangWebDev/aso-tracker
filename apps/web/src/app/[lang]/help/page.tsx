import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { HelpPage, helpMetadata } from '@/views/help';

type Params = Promise<{ lang: string }>;

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return helpMetadata(routeLocale((await params).lang));
}

export default async function LocalizedHelp({ params }: { params: Params }) {
  return <HelpPage lang={routeLocale((await params).lang)} />;
}
