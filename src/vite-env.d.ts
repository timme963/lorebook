/// <reference types="vite/client" />

/** Build-time settings of an installation; all optional, see .env.example. */
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_PUBLIC_URL?: string;
  readonly VITE_LEGAL_NAME?: string;
  readonly VITE_LEGAL_STREET?: string;
  readonly VITE_LEGAL_ZIP_CITY?: string;
  readonly VITE_LEGAL_COUNTRY?: string;
  readonly VITE_LEGAL_EMAIL?: string;
  readonly VITE_LEGAL_PHONE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
