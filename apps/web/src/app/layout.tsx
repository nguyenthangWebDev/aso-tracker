import type { Metadata } from 'next';
import { SITE_NAME, SITE_TAGLINE, siteUrl } from '@/lib/site';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { LOCALES, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { SkipLink } from '@/components/skip-link';
import { StaleBuildReload } from '@/components/stale-build-reload';

const SKIP_LABELS = Object.fromEntries(LOCALES.map((l) => [l, getMessages(l).common.skipToContent])) as Record<Locale, string>;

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
  // Search engine ownership tags (HTML-tag method). Values are public; set them in deploy.yml.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <SkipLink labels={SKIP_LABELS} />
        <StaleBuildReload />
        {children}
      </body>
    </html>
  );
}
