// NEXT_PUBLIC_* must be referenced literally so Next.js can inline them at build time.
export function supabasePublicEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }
  return { url, anonKey };
}

export function requireServerEnv(name: 'SUPABASE_SERVICE_ROLE_KEY' | 'LEMONSQUEEZY_WEBHOOK_SECRET'): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing server env ${name}`);
  return v;
}
