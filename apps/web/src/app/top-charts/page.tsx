import { TopChartsHub, topChartsHubMetadata } from '@/views/top-charts-hub';

// Cached HTML (ISR); charts are collected ~3×/day.
export const revalidate = 21600;

export const metadata = topChartsHubMetadata('en');

export default function Page() {
  return <TopChartsHub lang="en" />;
}
