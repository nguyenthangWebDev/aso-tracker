import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME, SITE_TAGLINE, siteUrl } from '@/lib/site';
import { Logo } from '@/components/logo';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { BETA } from '@aso/shared';

export const viewport = { themeColor: '#0b1120', colorScheme: 'dark' as const };

const DESCRIPTION =
  'Track where your app ranks for every keyword on the App Store and Google Play, compare against competitors, and get an email when rankings move.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s · ${SITE_NAME}` },
  description: DESCRIPTION,
  alternates: { canonical: './' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: DESCRIPTION,
    url: './',
  },
  twitter: { card: 'summary_large_image', title: `${SITE_NAME} — ${SITE_TAGLINE}`, description: DESCRIPTION },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border py-8 text-sm text-faint">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
            <Link href="/" className="flex items-center gap-2">
              <Logo className="h-5 w-5" /> {SITE_NAME}
            </Link>
            <nav className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/ideas" className="hover:text-text">App ideas</Link>
              <Link href="/#top-charts" className="hover:text-text">Top charts</Link>
              <Link href="/#pricing" className="hover:text-text">{BETA ? 'Free beta' : 'Pricing'}</Link>
              <Link href="/privacy" className="hover:text-text">Privacy</Link>
              <Link href="/terms" className="hover:text-text">Terms</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
