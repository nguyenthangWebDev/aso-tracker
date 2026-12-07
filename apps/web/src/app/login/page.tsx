import Link from 'next/link';
import type { Metadata } from 'next';
import { ActionForm, SubmitButton } from '@/components/forms';
import { Logo } from '@/components/logo';
import { SITE_NAME } from '@/lib/site';
import { sendMagicLink } from './actions';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next = '/dashboard', error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center px-6 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2 font-semibold">
        <Logo /> {SITE_NAME}
      </Link>
      <h1 className="text-2xl font-semibold">Sign in or create an account</h1>
      <p className="mt-2 text-sm text-muted">No password needed — we email you a one-time sign-in link.</p>

      {error && (
        <p className="mt-6 rounded-lg border border-down/40 bg-down/10 p-3 text-sm text-down">
          That sign-in link is invalid or has expired. Please request a new one.
        </p>
      )}

      <ActionForm action={sendMagicLink} className="mt-8 space-y-4" resetOnSuccess={false}>
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@studio.com" className="input" />
        </div>
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" name="consent" required className="mt-0.5 accent-[#338ced]" />
          <span>
            I agree to the{' '}
            <Link href="/terms" className="text-text underline underline-offset-2" target="_blank">Terms of Service</Link> and{' '}
            <Link href="/privacy" className="text-text underline underline-offset-2" target="_blank">Privacy Policy</Link>.
          </span>
        </label>
        <SubmitButton className="btn-primary w-full" pendingText="Sending…">Email me a sign-in link</SubmitButton>
      </ActionForm>
    </main>
  );
}
