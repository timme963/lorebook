import { CONFIG } from './lib/config';

/**
 * Details for the legal notice (Impressum) and privacy policy.
 * Empty fields appear on the page as "[bitte ergänzen]"; phone is optional.
 */
export const LEGAL = {
  // whoever runs an installation is responsible for it, so the details come from its own configuration
  ...CONFIG.legal,
  /** Date of the privacy policy version */
  updated: '17.11.2026',
};
