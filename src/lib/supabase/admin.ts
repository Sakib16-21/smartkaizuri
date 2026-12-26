/**
 * STRICTLY SERVER-ONLY privileged Supabase client (bypasses RLS).
 * Import ONLY in trusted server services for:
 *  - immutable audit log writes
 *  - rate-limited guest complaint submission & tracking verification
 *  - SUPER_ADMIN user role provisioning
 * NEVER import this module in client components or expose the key publicly.
 */
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL is missing on the server."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
