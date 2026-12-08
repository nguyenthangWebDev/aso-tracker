import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { IconBack } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = { title: 'Privacy Policy' };

// TEMPLATE — have a lawyer review before selling (see CLAUDE.md §12).
export default function PrivacyPage() {
  return (
    <>
      <main id="main" tabIndex={-1} className="prose-legal mx-auto max-w-2xl px-6 py-16">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-text"><IconBack /> {SITE_NAME}</Link>
        <h1 className="mt-6 text-3xl font-semibold">Privacy Policy</h1>
        <p className="mt-2">Last updated: December 2026</p>

        <h2>What we collect</h2>
        <ul>
          <li><strong>Your email address</strong> — to sign you in and send rank alerts.</li>
          <li><strong>What you track</strong> — app store links, keywords, countries and competitor apps. These are public store data, not personal data.</li>
          <li><strong>Technical logs</strong> — IP address and request logs kept by our hosting providers for security and abuse prevention.</li>
        </ul>
        <p>We do not collect your name, phone number or postal address. We do not use advertising trackers.</p>

        <h2>Payments</h2>
        <p>
          Payments are handled by Lemon Squeezy as merchant of record. Your card details go directly to them; we never receive or
          store them. We only store your subscription id, status and renewal date.
        </p>

        <h2>Where data is stored</h2>
        <p>
          Data is stored with Supabase (database and authentication, Singapore region) and served through Cloudflare. Alert emails
          are sent through Resend. These providers process data on our behalf and may be located outside your country, including
          outside Vietnam. By using the service you consent to this transfer.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep your data while your account is active. Delete your apps at any time from the dashboard; to delete your account
          entirely, email us and we will remove it within 30 days, except where the law requires us to keep records for longer.
        </p>

        <h2>Your rights</h2>
        <p>
          You can ask to access, correct, export or delete your personal data, or withdraw consent, by contacting us. You can turn off
          alert emails at any time from the dashboard.
        </p>

        <h2>Contact</h2>
        <p>Questions about privacy: privacy@yourdomain.com</p>
      </main>
      <SiteFooter />
    </>
  );
}
