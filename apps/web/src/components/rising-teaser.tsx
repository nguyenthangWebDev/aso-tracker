import Link from 'next/link';
import { compactNumber } from '@aso/shared';
import { AppIcon } from '@/components/app-icon';
import { fmt, localDate, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';
import type { RisingData } from '@/lib/play-apps';

/** Home block: Google Play apps published today (else this week) + the fastest growing. Hidden when there is no data. */
export function RisingTeaser({ data, ios, t, lang }: { data: RisingData; ios: RisingData; t: Messages['home']['rising']; lang: Locale }) {
  if (data.recent.length === 0 && data.fastest.length === 0) return null;
  const fresh = data.publishedToday.length > 0 ? data.publishedToday : data.recent;
  const freshTitle = data.publishedToday.length > 0 ? t.today : fmt(t.recent, { n: 7 });
  return (
    <section id="rising" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-12" aria-labelledby="rising-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-accent-text">{t.eyebrow}</p>
          <h2 id="rising-heading" className="mt-2 text-3xl font-semibold tracking-tight">{t.title}</h2>
          <p className="mt-1 text-sm text-muted">{t.lead}</p>
        </div>
        <Link href="/rising-apps" hrefLang="en" className="text-sm text-accent-text hover:underline">
          {t.seeAll} →
        </Link>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <h3 className="font-semibold">{freshTitle}</h3>
          {fresh.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t.none}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {fresh.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5">
                  <AppIcon src={a.icon} name={a.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.name}</p>
                    <p className="truncate text-xs text-muted">{localDate(lang, a.released)}{a.developer ? ` · ${a.developer}` : ''}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{fmt(t.installs, { n: compactNumber(a.installs) })}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold">{t.fastest}</h3>
          <ul className="mt-3 divide-y divide-border">
            {data.fastest.slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2.5">
                <AppIcon src={a.icon} name={a.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="truncate text-xs text-muted">{fmt(t.age, { n: a.ageDays })}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-accent-text">{fmt(t.perDay, { n: compactNumber(a.perDay) })}</span>
              </li>
            ))}
          </ul>
        </div>
        {ios.fastest.length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold">{t.fastestIos}</h3>
            <ul className="mt-3 divide-y divide-border">
              {ios.fastest.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5">
                  <AppIcon src={a.icon} name={a.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.name}</p>
                    <p className="truncate text-xs text-muted">{fmt(t.age, { n: a.ageDays })}</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-accent-text">{fmt(t.ratingsPerDay, { n: compactNumber(a.perDay) })}</span>
                </li>
              ))}
            </ul>
            <Link href="/rising-apps/app-store" hrefLang="en" className="mt-3 inline-block text-xs text-accent-text hover:underline">{t.seeAll} →</Link>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-faint">{t.note}</p>
    </section>
  );
}
