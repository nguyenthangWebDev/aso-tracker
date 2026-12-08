import { notFound, redirect } from 'next/navigation';
import { storeFromSlug } from '@aso/shared';

/** /top-charts/app-store → the hub (people trimming the URL). */
export default async function StoreRedirect({ params }: { params: Promise<{ store: string }> }) {
  const { store } = await params;
  if (!storeFromSlug(store)) notFound();
  redirect('/top-charts');
}
