import type { Metadata } from 'next';
import { PricingPage, pricingMetadata } from '@/views/pricing';

export const metadata: Metadata = pricingMetadata('en');

// Static content (plan numbers come from the build).
export const revalidate = 86400;

export default function Pricing() {
  return <PricingPage lang="en" />;
}
