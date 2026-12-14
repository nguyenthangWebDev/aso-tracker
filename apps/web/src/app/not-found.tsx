import Link from 'next/link';
import type { Metadata } from 'next';
import { LOCALES, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { LocaleVariant } from '@/components/locale-variant';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

function NotFoundPage({ lang }: { lang: Locale }) {
  const t = getMessages(lang).common.notFound;
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader lang={lang} />
      <main id="main" tabIndex={-1} className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-6xl font-semibold text-faint">404</p>
        <h1 className="mt-4 text-xl font-semibold">{t.title}</h1>
        <p className="mt-2 text-balance text-muted">{t.body}</p>
        <Link href={lp(lang, '/')} className="btn-primary mt-8">
          {t.home}
        </Link>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

// One shared not-found for every route: it can't read params or cookies, so all
// languages are prepared and the client picks one (URL prefix, or cookie in the app area).
export default function NotFound() {
  return <LocaleVariant variants={Object.fromEntries(LOCALES.map((l) => [l, <NotFoundPage key={l} lang={l} />])) as Record<Locale, React.ReactNode>} />;
}
