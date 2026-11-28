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

const supabaseUrl = setting(env.VITE_SUPABASE_URL);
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
  publicUrl: setting(env.VITE_PUBLIC_URL)?.replace(/\/$/, ''),
  legal: {
    name: setting(env.VITE_LEGAL_NAME) ?? '',
    street: setting(env.VITE_LEGAL_STREET) ?? '',
    zipCity: setting(env.VITE_LEGAL_ZIP_CITY) ?? '',
    country: setting(env.VITE_LEGAL_COUNTRY) ?? '',
    email: setting(env.VITE_LEGAL_EMAIL) ?? '',
    phone: setting(env.VITE_LEGAL_PHONE) ?? '',
  } satisfies LegalConfig,
} as const;
