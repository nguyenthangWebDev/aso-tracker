import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { COMPETITORS, getCompetitor } from '@/content/compare';
import { ComparePage, compareMetadata } from '@/views/compare';

type Params = Promise<{ slug: string }>;

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const c = getCompetitor((await params).slug);
  return c ? compareMetadata(c) : {};
}

export default async function Compare({ params }: { params: Params }) {
  const c = getCompetitor((await params).slug);
  if (!c) notFound();
  return <ComparePage competitor={c} />;
}
