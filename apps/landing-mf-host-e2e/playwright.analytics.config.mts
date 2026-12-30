import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './analytics',
  outputDir: '../../dist/.playwright/apps/landing-mf-host-e2e/analytics',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env['BASE_URL'] ?? 'http://127.0.0.1:8104',
    // Requests that escape interception can only reach a closed loopback port.
    launchOptions: {
      executablePath: process.env['LANDING_E2E_CHROMIUM'],
      proxy: {
        server: 'http://127.0.0.1:1',
        bypass: '127.0.0.1',
      },
    },
    serviceWorkers: 'block',
  },
});
