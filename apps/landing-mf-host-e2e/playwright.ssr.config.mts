import { returningVisitorStorage } from '@codegena/util-e2e';
import { defineConfig } from '@playwright/test';

import landingConfig from './playwright.config.mjs';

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
      ignoreDefaultArgs: ['--disable-back-forward-cache'],
    },
  },
});
