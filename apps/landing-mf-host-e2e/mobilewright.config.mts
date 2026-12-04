import { defineConfig } from 'mobilewright';
import { join } from 'node:path';

import { MacSimulatorDriver } from './iphone-safari/mac-simulator-driver.mts';

const reports = process.env['SAFARI_REPORT_DIR'];
const mobilecliUrl = process.env['MOBILECLI_URL'];

if (!reports || !mobilecliUrl) {
  throw new Error('Run iPhone Safari through the project’s Docker target.');
}

export default defineConfig({
  testDir: './iphone-safari',
  driver: new MacSimulatorDriver({
    mobilecliPath: join(import.meta.dirname, 'iphone-safari/remote-mobilecli.mts'),
    url: mobilecliUrl,
    autoStart: false,
  }),
  outputDir: `${reports}/test-output`,
  reporter: [
    ['list'],
    [join(import.meta.dirname, 'iphone-safari/screenshot-reporter.mts')],
    ['html', { open: 'never', outputFolder: `${reports}/mobilewright-report` }],
  ],
  platform: 'ios',
  deviceType: 'simulator',
  deviceName: /^iPhone 17$/,
  bundleId: 'com.apple.mobilesafari',
  projects: [{ name: 'iphone-safari' }],
  workers: 1,
  retries: 0,
  timeout: 90_000,
});
