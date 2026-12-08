'use server';

import { revalidatePath } from 'next/cache';
import { canUpgrade, isSupportedCountry, parseKeywordList, parseStoreInput } from '@aso/shared';
import { requireUser, requireUserWithPlan } from '@/lib/auth';
import { lookupApp } from '@/lib/store-lookup';
import { fail, planLimitMessage, success, type ActionState } from '@/lib/action-state';
import { fmt } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { planLabel, plural } from '@/i18n/app-format';

async function loadMainApp(supabase: Awaited<ReturnType<typeof requireUser>>['supabase'], appId: string) {
  const { data } = await supabase
    .from('apps')
    .select('id, platform, store_id, country, user_id')
    .eq('id', appId)
    .is('parent_app_id', null)
    .maybeSingle();
  return data;
}

/** Add one or many keywords (one per line) for a country. Limit checked server-side. */
export async function addKeywords(appId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user, plan } = await requireUserWithPlan();
  const locale = await cookieLocale();
  const msgs = getMessages(locale).app;
  const t = msgs.actions;
  const planName = planLabel(plan, msgs.plans);
  const app = await loadMainApp(supabase, appId);
  if (!app) return fail(t.appMissing);

  const country = String(formData.get('country') ?? '');
  if (!isSupportedCountry(country)) return fail(t.chooseCountry);

  const { keywords, rejected } = parseKeywordList(String(formData.get('keywords') ?? ''));
  if (keywords.length === 0) {
    return fail(rejected.length ? t.keywordTooLong : t.keywordEmpty);
  }
  if (keywords.length > plan.maxKeywords) {
    return fail(fmt(t.keywordsAtOnce, { n: plan.maxKeywords, plan: planName }), canUpgrade(plan));
  }

  // Skip ones already tracked for this app + country.
  const { data: existing, error: exErr } = await supabase
    .from('keywords')
    .select('term')
    .eq('app_id', appId)
    .eq('country', country)
    .in('term', keywords);
  if (exErr) return fail(t.genericError);
  const have = new Set((existing ?? []).map((k) => k.term));
  const fresh = keywords.filter((k) => !have.has(k));
  if (fresh.length === 0) return fail(t.keywordsAlreadyTracked);

  const { count, error: countErr } = await supabase.from('keywords').select('id', { count: 'exact', head: true });
  if (countErr) return fail(t.genericError);
  const remaining = plan.maxKeywords - (count ?? 0);
  if (fresh.length > remaining) {
    return fail(
      remaining <= 0
        ? fmt(t.keywordsAllUsed, { n: plan.maxKeywords, plan: planName })
        : plural(locale, t.keywordsRemaining, remaining, { plan: planName, entered: fresh.length }),
      canUpgrade(plan),
    );
  }

  const { error } = await supabase
    .from('keywords')
    .insert(fresh.map((term) => ({ user_id: user.id, app_id: appId, term, country })));
  if (error) {
    const limit = planLimitMessage(error, t);
    if (limit) return fail(limit, canUpgrade(plan));
    return fail(error.code === '23505' ? t.someKeywordsExist : t.addKeywordsFailed);
  }

  revalidatePath(`/apps/${appId}`);
  const skipped = keywords.length - fresh.length;
  const added = skipped
    ? plural(locale, t.keywordsAddedSkipped, fresh.length, { skipped })
    : plural(locale, t.keywordsAdded, fresh.length);
  return success(`${added} ${t.ranksAppearLater}`);
}

export async function deleteKeyword(appId: string, keywordId: string): Promise<void> {
  const { supabase } = await requireUser();
  await supabase.from('keywords').delete().eq('id', keywordId).eq('app_id', appId);
  revalidatePath(`/apps/${appId}`);
}

/** Form variant used by the client-side keyword table (ids come from hidden inputs). */
export async function removeKeyword(formData: FormData): Promise<void> {
  const appId = String(formData.get('appId') ?? '');
  const keywordId = String(formData.get('keywordId') ?? '');
  if (appId && keywordId) await deleteKeyword(appId, keywordId);
}

export async function addCompetitor(appId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user, plan } = await requireUserWithPlan();
  const msgs = getMessages(await cookieLocale()).app;
  const t = msgs.actions;
  const app = await loadMainApp(supabase, appId);
  if (!app) return fail(t.appMissing);

  const parsed = parseStoreInput(String(formData.get('url') ?? ''));
  if (!parsed) return fail(t.badCompetitorLink);
  if (parsed.platform !== app.platform) {
    return fail(app.platform === 'ios' ? t.competitorSameStoreIos : t.competitorSameStoreAndroid);
  }
  if (parsed.storeId === app.store_id) return fail(t.ownApp);

  const { count, error: countErr } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .eq('parent_app_id', appId);
  if (countErr) return fail(t.genericError);
  if ((count ?? 0) >= plan.maxCompetitorsPerApp) {
    return fail(fmt(t.competitorLimit, { n: plan.maxCompetitorsPerApp, plan: planLabel(plan, msgs.plans) }), canUpgrade(plan));
  }

  const { count: dup } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .eq('parent_app_id', appId)
    .eq('store_id', parsed.storeId);
  if ((dup ?? 0) > 0) return fail(t.competitorExists);

  const country = isSupportedCountry(parsed.country) ? parsed.country : app.country;
  const meta = await lookupApp(parsed.platform, parsed.storeId, country);
  if (meta.status === 'not_found') return fail(t.competitorNotFound);

  const { error } = await supabase.from('apps').insert({
    user_id: user.id,
    platform: parsed.platform,
    store_id: parsed.storeId,
    country,
    name: meta.name ?? null,
    icon_url: meta.iconUrl ?? null,
    developer: meta.developer ?? null,
    parent_app_id: appId,
  });
  if (error) {
    const limit = planLimitMessage(error, t);
    if (limit) return fail(limit, canUpgrade(plan));
    return fail(error.code === '23505' ? t.competitorExists : t.addCompetitorFailed);
  }

  revalidatePath(`/apps/${appId}`);
  return success(fmt(t.competitorAdded, { name: meta.name ?? parsed.storeId }));
}

export async function deleteCompetitor(appId: string, competitorId: string): Promise<void> {
  const { supabase } = await requireUser();
  await supabase.from('apps').delete().eq('id', competitorId).eq('parent_app_id', appId);
  revalidatePath(`/apps/${appId}`);
}
