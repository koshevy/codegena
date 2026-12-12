import {
  desktopChromiumProject,
  e2eCommonOptions,
  mobileChromiumProject,
} from '@codegena/util-e2e';
import { nxE2EPreset } from '@nx/playwright/preset';
import { type BrowserContextOptions, defineConfig } from '@playwright/test';

if (process.platform !== 'linux') {
  throw new Error('Run the landing Chromium tests through the project’s Docker targets.');
}

const baseURL = process.env['BASE_URL'] ?? 'http://127.0.0.1:8104';
const chromiumExecutablePath = process.env['LANDING_E2E_CHROMIUM'];
const previewUrl = new URL(baseURL);

export function returningVisitorStorage(
  origin: string,
): BrowserContextOptions['storageState'] {
  return {
    cookies: [],
    origins: [{
      origin,
      localStorage: [{ name: 'codegena:cookie-consent', value: 'disableAnalytics' }],
    }],
  };
}

export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  expect: { toHaveScreenshot: e2eCommonOptions.screenshots },
  workers: 2,
  use: {
    baseURL,
    launchOptions: { executablePath: chromiumExecutablePath },
    // Most journeys start with a returning visitor who already declined analytics.
    storageState: returningVisitorStorage(previewUrl.origin),
    screenshot: 'on',
    video: 'on',
    trace: 'on-first-retry',
  },
  projects: [
    {
      ...desktopChromiumProject,
      grepInvert: [/@mobile-peel|@mobile-effects|@mobile-foldering/],
    },
    {
      ...mobileChromiumProject,
      grepInvert: [
        /@desktop-touchpad|@desktop-menu|@desktop-foldering|@desktop-effects/,
      ],
    },
  ],
});
