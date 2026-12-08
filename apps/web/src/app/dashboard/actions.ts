'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { canUpgrade, isSupportedCountry, parseStoreInput } from '@aso/shared';
import { requireUser, requireUserWithPlan } from '@/lib/auth';
import { lookupApp } from '@/lib/store-lookup';
import { fail, planLimitMessage, success, type ActionState } from '@/lib/action-state';

/** Add a MAIN app from a store link. Plan limit checked here (server side). */
export async function addApp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user, plan } = await requireUserWithPlan();
  const parsed = parseStoreInput(String(formData.get('url') ?? ''));
  if (!parsed) {
    return fail('Paste an App Store link (apps.apple.com/…/id123) or a Google Play link (play.google.com/…?id=com.example).');
  }

  const { count, error: countError } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .is('parent_app_id', null);
  if (countError) return fail('Something went wrong. Please try again.');
  if ((count ?? 0) >= plan.maxApps) {
    return fail(`The ${plan.name} plan includes ${plan.maxApps} app${plan.maxApps === 1 ? '' : 's'}.`, canUpgrade(plan));
  }

  // Duplicate check BEFORE the store lookup, so resubmitting can't be used to
  // make unlimited store requests from our servers.
  const { count: dup } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .is('parent_app_id', null)
    .eq('platform', parsed.platform)
    .eq('store_id', parsed.storeId);
  if ((dup ?? 0) > 0) return fail('You already track this app.');

  const country = isSupportedCountry(parsed.country) ? parsed.country : 'us';
  const meta = await lookupApp(parsed.platform, parsed.storeId, country);
  if (meta.status === 'not_found') {
    return fail(`We couldn't find that app on ${parsed.platform === 'ios' ? 'the App Store' : 'Google Play'}.`);
  }

  const { data, error } = await supabase
    .from('apps')
    .insert({
      user_id: user.id,
      platform: parsed.platform,
      store_id: parsed.storeId,
      country,
      name: meta.name ?? null,
      icon_url: meta.iconUrl ?? null,
      developer: meta.developer ?? null,
      parent_app_id: null,
    })
    .select('id')
    .single();
  if (error) {
    if (error.code === '23505') return fail('You already track this app.');
    const limit = planLimitMessage(error);
    if (limit) return fail(limit, canUpgrade(plan));
    return fail('Could not add the app. Please try again.');
  }
  revalidatePath('/dashboard');
  redirect(`/apps/${data.id}`);
}

export async function deleteApp(appId: string): Promise<void> {
  const { supabase } = await requireUser();
  // RLS limits this to the user's own rows; cascades remove keywords/rankings.
  await supabase.from('apps').delete().eq('id', appId);
  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function setAlerts(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const enabled = formData.get('enabled') === 'on';
  const { error } = await supabase.from('profiles').update({ alerts_enabled: enabled }).eq('id', user.id);
  if (error) return fail('Could not save. Please try again.');
  revalidatePath('/dashboard');
  return success(enabled ? 'Email alerts are on.' : 'Email alerts are off.');
}

