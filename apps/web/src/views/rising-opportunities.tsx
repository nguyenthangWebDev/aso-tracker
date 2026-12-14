import Link from 'next/link';
import type { Metadata } from 'next';
import { PAIN_TOPICS } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SignupCta } from '@/components/signup-cta';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { fmt, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { genreLabel, getOpportunities, type OpportunityData } from '@/lib/play-apps';
import { pageMetadata } from './page-metadata';
import { risingAppPath } from './rising-detail';

export const OPPORTUNITIES_PATH = '/rising-apps/opportunities';

export function opportunitiesMetadata(lang: Locale): Metadata {
  const t = getMessages(lang).rising.opp;
  return pageMetadata(lang, OPPORTUNITIES_PATH, t.title, t.description);
}

function Heat({ d, lang }: { d: OpportunityData; lang: Locale }) {
  const t = getMessages(lang).rising;
  if (d.matrix.length === 0) return null;
  return (
    <div className="card mt-4 overflow-x-auto p-0">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">{t.opp.caption}</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted">
            <th scope="col" className="px-4 py-2 font-medium">{t.opp.category}</th>
            {PAIN_TOPICS.map((tp) => (
              <th key={tp} scope="col" className="px-2 py-2 text-right font-medium" title={t.topics.label[tp]}>{t.topics.short[tp]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.matrix.map((r) => (
            <tr key={r.genre} className="border-b border-border last:border-0">
              <th scope="row" className="px-4 py-2 text-left font-medium">
                {genreLabel(r.genre)}
                <span className="block text-xs font-normal text-faint">{fmt(t.opp.reviewsApps, { n: r.n, apps: r.apps })}</span>
              </th>
              {PAIN_TOPICS.map((tp) => {
                const v = r.pct[tp];
                const strong = v >= 25;
                return (
                  <td key={tp} className={`px-2 py-2 text-right tabular-nums ${strong ? 'font-semibold text-text' : v >= 12 ? 'text-text' : 'text-faint'}`}>
                    <span className={strong ? 'rounded bg-primary/30 px-1.5 py-0.5' : v >= 12 ? 'rounded bg-primary/15 px-1.5 py-0.5' : ''}>{v}%</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ d, name, lang }: { d: OpportunityData; name: string; lang: Locale }) {
  const t = getMessages(lang).rising;
  return (
    <section className="mt-12" aria-labelledby={`${d.store}-h`}>
      <h2 id={`${d.store}-h`} className="text-2xl font-semibold tracking-tight">{name}</h2>
      {d.top.length === 0 ? (
        <p className="card mt-4 p-5 text-sm text-muted">{t.opp.none}</p>
      ) : (
        <>
          <h3 className="mt-4 text-lg font-semibold">{t.opp.gaps}</h3>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            {d.top.slice(0, 8).map((o) => (
              <li key={`${o.genre}-${o.topic}`} className="card p-5">
                <p className="text-xs text-muted">{genreLabel(o.genre)} · {fmt(t.list.lowStar, { n: o.n, apps: o.apps })}</p>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <p className="font-semibold">{t.topics.label[o.topic]}</p>
                  <p className="text-xl font-semibold text-accent-text">{o.pct}%</p>
                </div>
                <p className="mt-2 text-sm text-muted">{t.topics.advice[o.topic]}</p>
                {o.examples.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label={t.opp.complaintApps}>
                    {o.examples.map((e) => (
                      <li key={e.id}>
                        <Link href={lp(lang, risingAppPath(d.store, e.id))} className="flex items-center gap-1.5 rounded-lg border border-border px-2 py-1 text-xs hover:bg-surface-2">
                          <AppIcon src={e.icon} name={e.name} size={18} />
                          <span className="max-w-[10rem] truncate">{e.name}</span>
                          <span className="text-muted">{e.pct}%</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <h3 className="mt-8 text-lg font-semibold">{t.opp.all}</h3>
          <Heat d={d} lang={lang} />
        </>
      )}
    </section>
  );
}

export async function OpportunitiesPage({ lang = 'en' }: { lang?: Locale }) {
  const t = getMessages(lang).rising;
  const [play, ios] = await Promise.all([getOpportunities('android'), getOpportunities('ios')]);
  return (
    <>
      <SiteHeader active="rising" lang={lang} />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs
          items={[
            { name: t.common.home, href: lp(lang, '/') },
            { name: t.common.risingApps, href: lp(lang, '/rising-apps') },
            { name: t.opp.eyebrow, href: lp(lang, OPPORTUNITIES_PATH) },
          ]}
        />
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-medium text-accent-text">{t.opp.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t.opp.title}</h1>
          <p className="mt-4 text-lg text-muted">{t.opp.lead}</p>
          <p className="mt-3 text-sm text-muted">{t.opp.method}</p>
        </div>
        <Section d={play} name="Google Play" lang={lang} />
        <Section d={ios} name="App Store" lang={lang} />
        <p className="mt-10 text-sm text-muted">
          {t.opp.seeBehind}{' '}
          <Link href={lp(lang, '/rising-apps')} className="text-accent-text underline underline-offset-2">{t.opp.play}</Link> {t.opp.and}{' '}
          <Link href={lp(lang, '/rising-apps/app-store')} className="text-accent-text underline underline-offset-2">{t.opp.ios}</Link>.
        </p>
        <SignupCta lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
