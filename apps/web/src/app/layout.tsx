import type { Metadata } from 'next';
import { SITE_NAME, SITE_TAGLINE, siteUrl } from '@/lib/site';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';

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
        <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
