import { join } from 'node:path';

export const coreVersionScreenshotStylePath = join(
  __dirname,
  'mask-core-package-version.css',
);

/**
 * Shared settings for end-to-end tests.
 */
export const e2eCommonOptions = {
  screenshots: {
    maxDiffPixels: 20,
    stylePath: coreVersionScreenshotStylePath,
    threshold: 0.2,
  },
} as const;

export const returningVisitorConsent = {
  name: 'codegena:cookie-consent',
  value: 'disableAnalytics',
} as const;
