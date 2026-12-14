import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RisingPage, risingMetadata } from '@/views/rising';

export const revalidate = 21600;
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ store: 'app-store' }];
}

export function generateMetadata(): Metadata {
  return risingMetadata('en', 'ios');
}

export default async function RisingAppStore({ params }: { params: Promise<{ store: string }> }) {
  if ((await params).store !== 'app-store') notFound();
  return <RisingPage lang="en" store="ios" />;
}
