import type { Metadata } from 'next';
import { RankCheckerPage, rankCheckerMetadata } from '@/views/rank-checker';

export const metadata: Metadata = rankCheckerMetadata('en');

// Static shell; the check runs client-side against /api/rank-check.
export const revalidate = 86400;

export default function KeywordRankChecker() {
  return <RankCheckerPage lang="en" />;
}
