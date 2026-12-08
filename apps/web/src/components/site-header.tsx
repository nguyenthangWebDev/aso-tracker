import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { AuthNav } from './auth-nav';
import { LanguageSwitcher } from './language-switcher';
import { Logo } from './logo';

/** Public header: sticky, frosted, same on every public page. */
export function SiteHeader({ active, lang = 'en' }: { active?: 'ideas' | 'home' | 'charts'; lang?: Locale }) {
  const t = getMessages(lang).common.nav;
  const link = (href: string, label: string, isActive = false) => (
    <Link
      href={lp(lang, href)}
      aria-current={isActive ? 'page' : undefined}
      className={`hidden md:inline ${isActive ? 'text-text' : 'text-muted hover:text-text'}`}
    >
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-bg/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-6 py-3">
        <Link href={lp(lang, '/')} className="flex shrink-0 items-center gap-2 font-semibold whitespace-nowrap">
          <Logo /> <span className="hidden min-[360px]:inline">{SITE_NAME}</span>
        </Link>
        <nav aria-label={t.primary} className="flex items-center gap-1 text-sm whitespace-nowrap sm:gap-4">
          {link('/#features', t.features)}
          {link('/ideas', t.ideas, active === 'ideas')}
          {link('/top-charts', t.topCharts, active === 'charts')}
          {link('/#faq', t.faq)}
          <Link href={lp(lang, '/ideas')} className={`hidden px-2 min-[440px]:inline md:hidden ${active === 'ideas' ? 'text-text' : 'text-muted'}`}>
            {t.ideasShort}
          </Link>
          <LanguageSwitcher current={lang} label={t.language} />
          <AuthNav labels={{ signIn: t.signIn, startFree: t.startFree, dashboard: t.dashboard }} />
        </nav>
      </div>
    </header>
  );
}
