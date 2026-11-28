/**
 * Settings that differ per installation, read once from the VITE_* variables at build time (see .env.example).
 * A fork that sets nothing builds a working app without sync, without update check and with an empty legal notice,
 * instead of silently using someone else's backend and address.
 */
function setting(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

const env = import.meta.env;

/** Only http(s) addresses; anything else would make the Supabase client throw while the app loads. */
// new URL() instead of URL.canParse: the latter is missing in Android WebViews before 120 and iOS before 17
function webAddress(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:' ? value : undefined;
  } catch {
    return undefined;
  }
}

const rawSupabaseUrl = setting(env.VITE_SUPABASE_URL);
const supabaseUrl = webAddress(rawSupabaseUrl);
if (rawSupabaseUrl && !supabaseUrl) {
  console.warn('[lorebook] VITE_SUPABASE_URL is not a valid http(s) address – account and sync are disabled');
}
const supabaseKey = setting(env.VITE_SUPABASE_PUBLISHABLE_KEY);

export interface SupabaseConfig {
  readonly url: string;
  readonly publishableKey: string;
}

export interface LegalConfig {
  readonly name: string;
  readonly street: string;
  readonly zipCity: string;
  readonly country: string;
  readonly email: string;
  readonly phone: string;
}

export const CONFIG = {
  /** Undefined unless both values are set: the app then runs without account and sync. */
  supabase:
    supabaseUrl && supabaseKey
      ? ({ url: supabaseUrl, publishableKey: supabaseKey } satisfies SupabaseConfig)
      : undefined,
  /** Address of the deployed website, needed by the Android app for the update check and outgoing links. */
  publicUrl: webAddress(setting(env.VITE_PUBLIC_URL))?.replace(/\/$/, ''),
  legal: {
    name: setting(env.VITE_LEGAL_NAME) ?? '',
    street: setting(env.VITE_LEGAL_STREET) ?? '',
    zipCity: setting(env.VITE_LEGAL_ZIP_CITY) ?? '',
    country: setting(env.VITE_LEGAL_COUNTRY) ?? '',
    email: setting(env.VITE_LEGAL_EMAIL) ?? '',
    phone: setting(env.VITE_LEGAL_PHONE) ?? '',
  } satisfies LegalConfig,
} as const;
