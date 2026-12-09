import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GUIDES, getGuide } from '@/content/guides';
import { GuidePage, guideMetadata } from '@/views/guides';

type Params = Promise<{ slug: string }>;

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const g = getGuide((await params).slug);
  return g ? guideMetadata(g) : {};
}

export default async function Guide({ params }: { params: Params }) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  return <GuidePage guide={g} />;
}
