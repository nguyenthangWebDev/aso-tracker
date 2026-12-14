import Link from 'next/link';
import type { ReactNode } from 'react';
import { BETA } from '@aso/shared';
import { signOut } from '@/app/login/actions';
import type { ServerClient } from '@/lib/supabase/server';
import { AppIcon } from './app-icon';
import { IconBarChart, IconBulb, IconHelp, IconKey, IconLayout, IconLogOut, IconMenu, IconPlus, IconTrend, IconTrophy } from './icons';
import { Wordmark } from './wordmark';
import { LanguageSwitcher } from './language-switcher';
import { SetHtmlLang } from './set-html-lang';
import { HTML_LANG, lp } from '@/i18n/config';
import { getMessages, type Messages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';

type ShellText = Messages['app']['shell'];

type NavApp = { id: string; name: string | null; store_id: string; icon_url: string | null; platform: 'ios' | 'android' };

async function loadApps(supabase: ServerClient): Promise<NavApp[]> {
  const { data } = await supabase
    .from('apps')
    .select('id, name, store_id, icon_url, platform')
    .is('parent_app_id', null)
    .order('created_at');
  return data ?? [];
}

function NavLink({ href, active, children }: { href: string; active?: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm ${
        active ? 'bg-surface-2 font-medium text-text' : 'text-muted hover:bg-surface-2/60 hover:text-text'
      }`}
    >
      {children}
    </Link>
  );
}

function NavContent({ apps, active, planName, email, t, helpHref, risingHref }: { apps: NavApp[]; active: string; planName: string; email: string; t: ShellText; helpHref: string; risingHref: string }) {
  return (
    <>
      <nav className="space-y-1" aria-label={t.main}>
        <NavLink href="/dashboard" active={active === 'overview'}>
          <IconLayout /> {t.overview}
        </NavLink>
        <NavLink href={risingHref}>
          <IconTrend /> {t.rising}
        </NavLink>
        <NavLink href="/ideas">
          <IconBulb /> {t.ideas}
        </NavLink>
        <NavLink href="/top-charts">
          <IconTrophy /> {t.topCharts}
        </NavLink>
        <NavLink href={helpHref}>
          <IconHelp /> {t.help}
        </NavLink>
        {!BETA && (
          <NavLink href="/billing" active={active === 'billing'}>
            <IconBarChart /> {t.billing}
          </NavLink>
        )}
      </nav>

      <div className="mt-6">
        <div className="flex items-center justify-between px-2.5 text-[11px] font-semibold tracking-wider text-faint uppercase">
          {t.yourApps}
          <Link href="/dashboard#add-app" className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-surface-2 hover:text-text" aria-label={t.addApp}>
            <IconPlus />
          </Link>
        </div>
        <ul className="mt-2 space-y-0.5">
          {apps.length === 0 && <li className="px-2.5 py-2 text-xs text-faint">{t.noApps}</li>}
          {apps.map((a) => (
            <li key={a.id}>
              <NavLink href={`/apps/${a.id}`} active={active === a.id}>
                <AppIcon src={a.icon_url} name={a.name ?? a.store_id} size={22} />
                <span className="min-w-0 flex-1 truncate">{a.name ?? a.store_id}</span>
                <span className="text-[10px] text-faint">{a.platform === 'ios' ? t.platformIos : t.platformAndroid}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto border-t border-border pt-4">
        <div className="flex items-center gap-2 px-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-accent-text">
            {email.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{email}</p>
            <p className="text-xs text-faint">{planName}</p>
          </div>
          <Link href="/account/password" aria-label={t.password} title={t.password} className={`rounded-md p-2 hover:bg-surface-2 hover:text-text ${active === 'password' ? 'text-text' : 'text-faint'}`}>
            <IconKey />
          </Link>
          <form action={signOut}>
            <button className="rounded-md p-2 text-faint hover:bg-surface-2 hover:text-text" aria-label={t.signOut} title={t.signOut}>
              <IconLogOut />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

/** Signed-in layout: sidebar on desktop, collapsible menu on mobile. */
export async function AppShell({
  supabase,
  email,
  planName,
  active,
  children,
}: {
  supabase: ServerClient;
  email: string;
  /** Already localized (see planLabel). */
  planName: string;
  active: string;
  children: ReactNode;
}) {
  const [apps, locale] = await Promise.all([loadApps(supabase), cookieLocale()]);
  const t = getMessages(locale).app.shell;
  const nav = <NavContent apps={apps} active={active} planName={planName} email={email} t={t} helpHref={lp(locale, '/help')} risingHref={lp(locale, '/rising-apps')} />;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <SetHtmlLang lang={HTML_LANG[locale]} />
      <aside aria-label={t.sidebar} className="sticky top-0 hidden h-screen flex-col border-r border-border bg-surface/40 px-3 py-4 lg:flex">
        <div className="mb-6 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 px-2.5 font-semibold">
            <Wordmark logoClassName="h-7 w-7" />
          </Link>
          <LanguageSwitcher current={locale} label={t.language} />
        </div>
        {nav}
      </aside>

      <div className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur lg:hidden">
        <div className="flex items-start">
          <details className="group min-w-0 flex-1">
            <summary aria-label={t.menu} className="flex list-none items-center justify-between px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2 font-semibold">
                <Wordmark logoClassName="h-7 w-7" />
              </span>
              <span className="rounded-md p-2 text-muted group-open:bg-surface-2" aria-hidden="true">
                <IconMenu />
              </span>
            </summary>
            <div className="flex max-h-[70vh] flex-col overflow-y-auto border-t border-border px-3 py-3">{nav}</div>
          </details>
          <div className="py-3 pr-3">
            <LanguageSwitcher current={locale} label={t.language} />
          </div>
        </div>
      </div>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
