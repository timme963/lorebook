import { Capacitor } from '@capacitor/core';
import { CONFIG } from './config';

/** true in the Android app (Capacitor), false in the browser / as PWA */
export const isNative = Capacitor.isNativePlatform();

/**
 * Public address of the website: the configured one, in the browser otherwise the page's own origin.
 * The Android app has no origin of its own, so without configuration it simply skips the update check.
 */
export const PUBLIC_URL: string | undefined = CONFIG.publicUrl ?? (isNative ? undefined : globalThis.location?.origin);

/** Android app download (copied from the latest GitHub build on deploy) */
export const APK_URL: string | undefined = PUBLIC_URL && `${PUBLIC_URL}/lorebook.apk`;
