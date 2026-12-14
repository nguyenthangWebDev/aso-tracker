import { release } from 'node:os';
import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

const nextConfig: NextConfig = {
  transpilePackages: ['@aso/shared'],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // No framing (clickjacking); base/object locked down. script-src is
          // left open because Next inlines bootstrap scripts without nonces.
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        ],
      },
    ];
  },
};

export default nextConfig;

// Lets `next dev` read Cloudflare bindings / .dev.vars like production. Not during
// `next build`: parallel build workers would race on the local KV/SQLite state.
// The Workers runtime (workerd) needs macOS 13.5+ (Darwin 22.6). On older Macs, or with SKIP_CF_DEV=1, skip it:
// the app code never reads Cloudflare bindings in `next dev`, so the pages still work (only `npm run preview` needs workerd).
const [darwinMajor = 0, darwinMinor = 0] = release().split('.').map(Number);
const workerdUnsupported = process.platform === 'darwin' && (darwinMajor < 22 || (darwinMajor === 22 && darwinMinor < 6));
if (process.env.NODE_ENV === 'development' && !workerdUnsupported && process.env.SKIP_CF_DEV !== '1') initOpenNextCloudflareForDev();
