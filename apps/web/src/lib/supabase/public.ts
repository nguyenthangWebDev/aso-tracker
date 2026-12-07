import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@aso/shared';
import { supabasePublicEnv } from '../env';

/** Anonymous client for public data (top charts). No session, no cookies. */
export function createPublicClient() {
  const { url, anonKey } = supabasePublicEnv();
  return createClient<Database>(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
