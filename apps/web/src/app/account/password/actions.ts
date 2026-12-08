'use server';

import { requireUser } from '@/lib/auth';
import { fail, success, type ActionState } from '@/lib/action-state';
import { checkNewPassword } from '@/lib/password';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';

export async function setPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const t = getMessages(await cookieLocale()).auth.account;
  const password = String(formData.get('password') ?? '');
  const problem = checkNewPassword(password, String(formData.get('confirm') ?? ''));
  if (problem) return fail(t[problem]);
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === 'weak_password' || error.code === 'same_password') return fail(t.weak);
    return fail(t.failed);
  }
  return success(t.saved);
}
