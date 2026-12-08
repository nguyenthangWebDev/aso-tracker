import { notFound } from 'next/navigation';
import { HTML_LANG, PREFIXED_LOCALES, isLocale } from '@/i18n/config';
import { SetHtmlLang } from '@/components/set-html-lang';

// /vi, /zh, /ja, /hi — English lives at the root. Unknown first segments 404.
export function generateStaticParams() {
  return PREFIXED_LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === 'en') notFound();
  return (
    <>
      <SetHtmlLang lang={HTML_LANG[lang]} />
      {children}
    </>
  );
}
