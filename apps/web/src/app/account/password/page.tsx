import type { Metadata } from 'next';
import { requireUserWithPlan } from '@/lib/auth';
import { AppShell } from '@/components/app-shell';
import { ActionForm, SubmitButton } from '@/components/forms';
import { PASSWORD_MAX, PASSWORD_MIN } from '@/lib/password';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { planLabel } from '@/i18n/app-format';
import { setPassword } from './actions';

export async function generateMetadata(): Promise<Metadata> {
  return { title: getMessages(await cookieLocale()).auth.account.metaTitle, robots: { index: false } };
}

export default async function PasswordPage() {
  const { supabase, user, plan } = await requireUserWithPlan();
  const msgs = getMessages(await cookieLocale());
  const t = msgs.auth.account;
  return (
    <AppShell supabase={supabase} email={user.email ?? ''} planName={planLabel(plan, msgs.app.plans)} active="password">
      <div className="max-w-md">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.intro}</p>
        <ActionForm action={setPassword} upgradeLabel={msgs.app.forms.upgradeToPro} className="mt-8 space-y-4">
          <div>
            <label htmlFor="password" className="label">{t.newPassword}</label>
            <input id="password" name="password" type="password" required minLength={PASSWORD_MIN} maxLength={PASSWORD_MAX} autoComplete="new-password" className="input" />
            <p className="mt-1 text-xs text-faint">{t.hint}</p>
          </div>
          <div>
            <label htmlFor="confirm" className="label">{t.confirm}</label>
            <input id="confirm" name="confirm" type="password" required minLength={PASSWORD_MIN} maxLength={PASSWORD_MAX} autoComplete="new-password" className="input" />
          </div>
          <SubmitButton className="btn-primary" pendingText={t.saving}>{t.save}</SubmitButton>
        </ActionForm>
      </div>
    </AppShell>
  );
}
