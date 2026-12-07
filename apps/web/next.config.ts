import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

const nextConfig: NextConfig = {
  transpilePackages: ['@aso/shared'],
  poweredByHeader: false,
};

export default nextConfig;

// Lets `next dev` read Cloudflare bindings / .dev.vars like production.
initOpenNextCloudflareForDev();
