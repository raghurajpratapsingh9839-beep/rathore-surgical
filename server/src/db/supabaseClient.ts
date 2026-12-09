import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppConfig } from '../config/env.js';

export function createSupabaseServiceClient(config: AppConfig): SupabaseClient | null {
  if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
    return null;
  }

  return createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
