import Link from 'next/link';
import type { Metadata } from 'next';
import { canUpgrade, countryFlag } from '@aso/shared';
import { requireUserWithPlan } from '@/lib/auth';
import { AppHeader } from '@/components/app-header';
import { AppIcon, PlatformBadge } from '@/components/app-icon';
import { ActionForm, SubmitButton } from '@/components/forms';
import { UsageBar } from '@/components/usage-bar';
import { addApp, setAlerts } from './actions';

export const metadata: Metadata = { title: 'Your apps' };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ add?: string }>;
}) {
  const { add } = await searchParams;
  const { supabase, user, profile, plan } = await requireUserWithPlan();

  const [{ data: apps, error }, { count: keywordCount }] = await Promise.all([
    supabase
      .from('apps')
      .select('id, platform, store_id, country, name, icon_url, developer, parent_app_id, created_at, keywords(count)')
      .order('created_at'),
    supabase.from('keywords').select('id', { count: 'exact', head: true }),
  ]);
  if (error) throw new Error(error.message);

  const all = apps ?? [];
  const mains = all.filter((a) => a.parent_app_id === null);
  const competitorCount = (id: string) => all.filter((a) => a.parent_app_id === id).length;

  return (
    <>
      <AppHeader email={user.email ?? ''} planName={plan.name} />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <section>
            <h1 className="text-2xl font-semibold">Your apps</h1>

            <ActionForm action={addApp} className="card mt-6 p-5">
              <label htmlFor="url" className="label">Add an app</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="url"
                  name="url"
                  required
                  defaultValue={typeof add === 'string' ? add.slice(0, 300) : undefined}
                  autoFocus={Boolean(add)}
                  placeholder="Paste an App Store or Google Play link"
                  className="input"
                />
                <SubmitButton className="btn-primary whitespace-nowrap" pendingText="Adding…">Add app</SubmitButton>
              </div>
              <p className="mt-2 text-xs text-faint">e.g. apps.apple.com/us/app/…/id123456789 · play.google.com/store/apps/details?id=com.example · or just the id / package name</p>
            </ActionForm>

            {mains.length === 0 ? (
              <div className="card mt-6 p-10 text-center text-muted">
                <p className="text-text">No apps yet.</p>
                <p className="mt-1 text-sm">Add your app above, then add keywords and competitors to start tracking.</p>
              </div>
            ) : (
              <ul className="mt-6 grid gap-3">
                {mains.map((a) => {
                  const kw = a.keywords[0]?.count ?? 0;
                  const comps = competitorCount(a.id);
                  return (
                    <li key={a.id}>
                      <Link href={`/apps/${a.id}`} className="card flex items-center gap-4 p-4 transition-colors hover:border-accent/60">
                        <AppIcon src={a.icon_url} name={a.name ?? a.store_id} size={48} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium">{a.name ?? a.store_id}</span>
                            <PlatformBadge platform={a.platform} />
                          </div>
                          <p className="truncate text-sm text-muted">
                            {a.developer ?? (a.name ? '' : 'Fetching details — updates within 24h')}
                          </p>
                        </div>
                        <div className="hidden text-right text-sm sm:block">
                          <div>{kw} keyword{kw === 1 ? '' : 's'}</div>
                          <div className="text-muted">
                            {comps} competitor{comps === 1 ? '' : 's'} · {countryFlag(a.country)}
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <aside className="space-y-4">
            <div className="card space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{plan.name} plan</h2>
                {canUpgrade(plan) && (
                  <Link href="/billing" className="text-sm text-accent-text hover:underline">Upgrade</Link>
                )}
              </div>
              <UsageBar label="Keywords" used={keywordCount ?? 0} max={plan.maxKeywords} />
              <UsageBar label="Apps" used={mains.length} max={plan.maxApps} />
              <p className="text-xs text-faint">Up to {plan.maxCompetitorsPerApp} competitors per app.</p>
            </div>

            <ActionForm action={setAlerts} className="card p-5" resetOnSuccess={false}>
              <h2 className="font-semibold">Email alerts</h2>
              <p className="mt-1 text-sm text-muted">
                One email per day when a keyword moves 5+ places, enters or leaves the top 10, or appears / disappears.
              </p>
              <label className="mt-4 flex items-center gap-2 text-sm">
                <input type="checkbox" name="enabled" defaultChecked={profile?.alerts_enabled ?? true} className="accent-[#338ced]" />
                Send me rank alerts at {profile?.email ?? user.email}
              </label>
              <SubmitButton className="btn-ghost mt-4 w-full">Save</SubmitButton>
            </ActionForm>

            <p className="px-1 text-xs leading-relaxed text-faint">
              Ranks are checked once a day (around 01:00 UTC). App Store ranks come from iTunes Search data and can differ slightly
              from what you see on a device.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}
