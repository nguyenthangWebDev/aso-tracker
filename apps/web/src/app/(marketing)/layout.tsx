import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';

/** Public pages: content + marketing footer. Signed-in app pages have no footer. */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
