'use server';

import { revalidatePath } from 'next/cache';
import { canUpgrade, isSupportedCountry, parseKeywordList, parseStoreInput } from '@aso/shared';
import { requireUser, requireUserWithPlan } from '@/lib/auth';
import { lookupApp } from '@/lib/store-lookup';
import { fail, planLimitMessage, success, type ActionState } from '@/lib/action-state';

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
  const app = await loadMainApp(supabase, appId);
  if (!app) return fail('App not found.');

  const country = String(formData.get('country') ?? '');
  if (!isSupportedCountry(country)) return fail('Please choose a country.');

  const { keywords, rejected } = parseKeywordList(String(formData.get('keywords') ?? ''));
  if (keywords.length === 0) {
    return fail(rejected.length ? 'Keywords must be 100 characters or less.' : 'Enter at least one keyword.');
  }
  if (keywords.length > plan.maxKeywords) {
    return fail(`You can add up to ${plan.maxKeywords} keywords at once on the ${plan.name} plan.`, canUpgrade(plan));
  }

  // Skip ones already tracked for this app + country.
  const { data: existing, error: exErr } = await supabase
    .from('keywords')
    .select('term')
    .eq('app_id', appId)
    .eq('country', country)
    .in('term', keywords);
  if (exErr) return fail('Something went wrong. Please try again.');
  const have = new Set((existing ?? []).map((k) => k.term));
  const fresh = keywords.filter((k) => !have.has(k));
  if (fresh.length === 0) return fail('Those keywords are already tracked for this country.');

  const { count, error: countErr } = await supabase.from('keywords').select('id', { count: 'exact', head: true });
  if (countErr) return fail('Something went wrong. Please try again.');
  const remaining = plan.maxKeywords - (count ?? 0);
  if (fresh.length > remaining) {
    return fail(
      remaining <= 0
        ? `You're using all ${plan.maxKeywords} keywords on the ${plan.name} plan.`
        : `You can add ${remaining} more keyword${remaining === 1 ? '' : 's'} on the ${plan.name} plan (you entered ${fresh.length}).`,
      canUpgrade(plan),
    );
  }

  const { error } = await supabase
    .from('keywords')
    .insert(fresh.map((term) => ({ user_id: user.id, app_id: appId, term, country })));
  if (error) {
    const limit = planLimitMessage(error);
    if (limit) return fail(limit, canUpgrade(plan));
    return fail(error.code === '23505' ? 'Some keywords were already added.' : 'Could not add keywords. Please try again.');
  }

  revalidatePath(`/apps/${appId}`);
  const skipped = keywords.length - fresh.length;
  return success(
    `Added ${fresh.length} keyword${fresh.length === 1 ? '' : 's'}${skipped ? ` (${skipped} already tracked)` : ''}. Ranks appear after the next daily check.`,
  );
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
  const app = await loadMainApp(supabase, appId);
  if (!app) return fail('App not found.');

  const parsed = parseStoreInput(String(formData.get('url') ?? ''));
  if (!parsed) return fail('Paste an App Store or Google Play link.');
  if (parsed.platform !== app.platform) {
    return fail(`Competitors must be on the same store (${app.platform === 'ios' ? 'App Store' : 'Google Play'}).`);
  }
  if (parsed.storeId === app.store_id) return fail("That's your own app.");

  const { count, error: countErr } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .eq('parent_app_id', appId);
  if (countErr) return fail('Something went wrong. Please try again.');
  if ((count ?? 0) >= plan.maxCompetitorsPerApp) {
    return fail(`The ${plan.name} plan includes ${plan.maxCompetitorsPerApp} competitors per app.`, canUpgrade(plan));
  }

  const { count: dup } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .eq('parent_app_id', appId)
    .eq('store_id', parsed.storeId);
  if ((dup ?? 0) > 0) return fail('This competitor is already added.');

  const country = isSupportedCountry(parsed.country) ? parsed.country : app.country;
  const meta = await lookupApp(parsed.platform, parsed.storeId, country);
  if (meta.status === 'not_found') return fail("We couldn't find that app in the store.");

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
    const limit = planLimitMessage(error);
    if (limit) return fail(limit, canUpgrade(plan));
    return fail(error.code === '23505' ? 'This competitor is already added.' : 'Could not add competitor. Please try again.');
  }

  revalidatePath(`/apps/${appId}`);
  return success(`Added ${meta.name ?? parsed.storeId}. Its ranks appear after the next daily check.`);
}

export async function deleteCompetitor(appId: string, competitorId: string): Promise<void> {
  const { supabase } = await requireUser();
  await supabase.from('apps').delete().eq('id', competitorId).eq('parent_app_id', appId);
  revalidatePath(`/apps/${appId}`);
}
