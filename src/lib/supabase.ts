import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CONFIG } from './config';
import { tr } from './i18n';

/** Null when the installation has no Supabase project configured; the app then runs without account and sync. */
export const supabase: SupabaseClient | null = CONFIG.supabase
  ? createClient(CONFIG.supabase.url, CONFIG.supabase.publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // sign-in with a code from the email instead of a link – also works in the installed app
        detectSessionInUrl: false,
      },
    })
  : null;

export const syncAvailable = supabase !== null;

/** The client for code paths that only run with sync configured. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      tr(
        'Account und Sync sind in dieser Installation nicht eingerichtet.',
        'Account and sync are not set up in this installation.',
      ),
    );
  }
  return supabase;
}
