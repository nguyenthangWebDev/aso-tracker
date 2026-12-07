import 'server-only';
import { redirect } from 'next/navigation';
import { getPlan, type ProfileRow } from '@aso/shared';
import { createClient } from './supabase/server';

/** For pages/actions that need a signed-in user. Redirects to /login otherwise. */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

export async function getProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<ProfileRow | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function requireUserWithPlan() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  return { supabase, user, profile, plan: getPlan(profile?.plan) };
}
