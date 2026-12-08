import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteHeader, isSignedIn } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = { title: 'Page not found' };

export default async function NotFound() {
  const signedIn = await isSignedIn();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader signedIn={signedIn} />
      <main id="main" tabIndex={-1} className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-6xl font-semibold text-faint">404</p>
        <h1 className="mt-4 text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-balance text-muted">This page doesn&apos;t exist, or you don&apos;t have access to it.</p>
        <Link href={signedIn ? '/dashboard' : '/'} className="btn-primary mt-8">
          {signedIn ? 'Back to your apps' : 'Go to the homepage'}
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
