import { defineConfig } from '@playwright/test';

import landingConfig, { returningVisitorStorage } from './playwright.config.mjs';

const baseURL = 'https://localhost:8443';

export default defineConfig({
  ...landingConfig,
  testDir: './ssr',
  use: {
    ...landingConfig.use,
    baseURL,
    storageState: returningVisitorStorage(baseURL),
    launchOptions: {
      ...landingConfig.use?.launchOptions,
      args: ['--ignore-certificate-errors'],
    },
  },
});
