import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@aso/shared';

export type AdminClient = SupabaseClient<Database>;

/** Service-role client: bypasses RLS. Only ever used server-side. */
export function createAdminClient(): AdminClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
