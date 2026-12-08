import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { IconBack } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = { title: 'Terms of Service' };

// TEMPLATE — have a lawyer review before selling (see CLAUDE.md §12).
export default function TermsPage() {
  return (
    <>
      <main id="main" tabIndex={-1} className="prose-legal mx-auto max-w-2xl px-6 py-16">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-text"><IconBack /> {SITE_NAME}</Link>
        <h1 className="mt-6 text-3xl font-semibold">Terms of Service</h1>
        <p className="mt-2">Last updated: December 2026</p>

        <h2>The service</h2>
        <p>
          {SITE_NAME} checks public App Store and Google Play search results once a day and shows where apps rank for the keywords
          you choose. It is not affiliated with Apple or Google.
        </p>

        <h2>Accuracy</h2>
        <p>
          Rankings come from public search data (for the App Store, the iTunes Search API). They can differ from what a specific
          user sees on a device because of personalization, location, device and timing. Data is provided “as is”, without warranty.
        </p>

        <h2>Your account</h2>
        <ul>
          <li>You are responsible for activity under your account and for keeping access to your email secure.</li>
          <li>Do not abuse the service, attempt to bypass plan limits, or use it to break any law or store policy.</li>
          <li>We may suspend accounts that abuse the service.</li>
        </ul>

        <h2>Plans and payment</h2>
        <ul>
          <li>Paid plans are billed monthly or yearly in advance through Lemon Squeezy, our merchant of record.</li>
          <li>You can cancel anytime; your plan stays active until the end of the paid period. We don&apos;t offer partial refunds unless required by law.</li>
          <li>If your plan ends, your data is kept, and only the items within the Free plan limits keep being checked.</li>
          <li>We may change prices with at least 30 days&apos; notice by email.</li>
        </ul>

        <h2>Liability</h2>
        <p>
          To the extent permitted by law, our total liability is limited to the amount you paid us in the 12 months before the claim.
        </p>

        <h2>Changes</h2>
        <p>We may update these terms. Material changes will be announced by email at least 14 days in advance.</p>

        <h2>Contact</h2>
        <p>support@yourdomain.com</p>
      </main>
      <SiteFooter />
    </>
  );
}
