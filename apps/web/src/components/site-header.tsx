import Link from 'next/link';
import { lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { AuthNav } from './auth-nav';
import { LanguageSwitcher } from './language-switcher';
import { MobileMenu } from './mobile-menu';
import { Wordmark } from './wordmark';

type Active = 'ideas' | 'home' | 'charts' | 'pricing' | 'rankChecker' | 'rising';

/**
 * Public header: sticky, frosted, same on every public page.
 * Desktop (xl+): logo · 5 links · language · Sign in · Start free.
 * Smaller: logo · language · Sign in · Menu (links + Start free inside).
 */
export function SiteHeader({ active, lang = 'en' }: { active?: Active; lang?: Locale }) {
  const t = getMessages(lang).common.nav;
  const links: { key: Active; href: string; label: string }[] = [
    { key: 'rising', href: lp(lang, '/rising-apps'), label: t.rising },
    { key: 'ideas', href: lp(lang, '/ideas'), label: t.ideas },
    { key: 'charts', href: lp(lang, '/top-charts'), label: t.topCharts },
    { key: 'rankChecker', href: lp(lang, '/keyword-rank-checker'), label: t.rankChecker },
    { key: 'pricing', href: lp(lang, '/pricing'), label: t.pricing },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-bg/85 backdrop-blur-md">
      <div className="relative mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={lp(lang, '/')} className="flex shrink-0 items-center gap-2 text-lg whitespace-nowrap">
          <Wordmark logoClassName="h-8 w-8" showTracker={false} />
        </Link>
        <nav aria-label={t.primary} className="hidden items-center gap-6 text-sm font-semibold whitespace-nowrap xl:flex">
          {links.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              aria-current={active === l.key ? 'page' : undefined}
              className={`py-2 ${active === l.key ? 'text-accent-text' : 'text-muted hover:text-text'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher current={lang} label={t.language} />
          <AuthNav labels={{ signIn: t.signIn, startFree: t.startFree, dashboard: t.dashboard }} />
          <MobileMenu
            links={links.map((l) => ({ href: l.href, label: l.label, current: active === l.key }))}
            labels={{ menu: t.menu, close: t.close, startFree: t.startFree, dashboard: t.dashboard, primary: t.primary }}
          />
        </div>
      </div>
    </header>
  );
}
