import { CONFIG } from './lib/config';

/**
 * Details for the legal notice (Impressum) and privacy policy.
 * Empty name, street, zip/city or email appear as "[bitte ergänzen]"; country and phone are optional.
 */
export const LEGAL = {
  // whoever runs an installation is responsible for it, so the details come from its own configuration
  ...CONFIG.legal,
  /** Date of the privacy policy version */
  updated: '28.11.2026',
};
