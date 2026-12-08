'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { canUpgrade, isSupportedCountry, parseStoreInput } from '@aso/shared';
import { requireUser, requireUserWithPlan } from '@/lib/auth';
import { lookupApp } from '@/lib/store-lookup';
import { fail, planLimitMessage, success, type ActionState } from '@/lib/action-state';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { planLabel, plural } from '@/i18n/app-format';

/** Add a MAIN app from a store link. Plan limit checked here (server side). */
export async function addApp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user, plan } = await requireUserWithPlan();
  const locale = await cookieLocale();
  const msgs = getMessages(locale).app;
  const t = msgs.actions;
  const parsed = parseStoreInput(String(formData.get('url') ?? ''));
  if (!parsed) {
    return fail(t.badAppLink);
  }

  const { count, error: countError } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .is('parent_app_id', null);
  if (countError) return fail(t.genericError);
  if ((count ?? 0) >= plan.maxApps) {
    return fail(plural(locale, t.appLimit, plan.maxApps, { plan: planLabel(plan, msgs.plans) }), canUpgrade(plan));
  }

  // Duplicate check BEFORE the store lookup, so resubmitting can't be used to
  // make unlimited store requests from our servers.
  const { count: dup } = await supabase
    .from('apps')
    .select('id', { count: 'exact', head: true })
    .is('parent_app_id', null)
    .eq('platform', parsed.platform)
    .eq('store_id', parsed.storeId);
  if ((dup ?? 0) > 0) return fail(t.alreadyTracked);

  const country = isSupportedCountry(parsed.country) ? parsed.country : 'us';
  const meta = await lookupApp(parsed.platform, parsed.storeId, country);
  if (meta.status === 'not_found') {
    return fail(parsed.platform === 'ios' ? t.appNotFoundIos : t.appNotFoundAndroid);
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
    if (error.code === '23505') return fail(t.alreadyTracked);
    const limit = planLimitMessage(error, t);
    if (limit) return fail(limit, canUpgrade(plan));
    return fail(t.addAppFailed);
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
  const t = getMessages(await cookieLocale()).app.actions;
  const enabled = formData.get('enabled') === 'on';
  const { error } = await supabase.from('profiles').update({ alerts_enabled: enabled }).eq('id', user.id);
  if (error) return fail(t.saveFailed);
  revalidatePath('/dashboard');
  return success(enabled ? t.alertsOn : t.alertsOff);
}

