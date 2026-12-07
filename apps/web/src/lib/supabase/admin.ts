import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@aso/shared';
import { requireServerEnv, supabasePublicEnv } from '../env';

/** Service-role client — bypasses RLS. Use ONLY in trusted server code (webhooks). */
export function createAdminClient() {
  return createClient<Database>(supabasePublicEnv().url, requireServerEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
