import type { Metadata } from 'next';
import { routeLocale } from '@/i18n/server';
import { RankCheckerPage, rankCheckerMetadata } from '@/views/rank-checker';

type Params = Promise<{ lang: string }>;

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return rankCheckerMetadata(routeLocale((await params).lang));
}

export default async function LocalizedKeywordRankChecker({ params }: { params: Params }) {
  return <RankCheckerPage lang={routeLocale((await params).lang)} />;
}
