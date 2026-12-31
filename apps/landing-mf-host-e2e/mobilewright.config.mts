import { defineConfig } from 'mobilewright';
import { join } from 'node:path';

import { MacSimulatorDriver } from './iphone-safari/mac-simulator-driver.mts';

const reports = process.env['SAFARI_REPORT_DIR'];
const mobilecliUrl = process.env['MOBILECLI_URL'];

if (!reports || !mobilecliUrl) {
  throw new Error('Run iPhone Safari through the project’s Docker target.');
}

const [, , command, ...args] = process.argv;

// Compose always passes --grep=, with an empty value for the full suite.
const isFullSuite = command === 'test' && args.every((argument) => (
  argument.startsWith('--config=')
  || argument === '--grep='
  || argument === '--update-snapshots'
  || argument.startsWith('--update-snapshots=')
));

const config = defineConfig({
  ...(isFullSuite && {
    globalTeardown: join(import.meta.dirname, 'iphone-safari/close-safari-tabs.mts'),
  }),
  testDir: './iphone-safari',
  driver: new MacSimulatorDriver({
    mobilecliPath: join(import.meta.dirname, 'iphone-safari/remote-mobilecli.mts'),
    url: mobilecliUrl,
    autoStart: false,
  }),
  outputDir: `${reports}/test-output`,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: `${reports}/mobilewright-report` }],
  ],
  platform: 'ios',
  deviceType: 'simulator',
  deviceName: /^iPhone 17$/,
  bundleId: 'com.apple.mobilesafari',
  projects: [{ name: 'iphone-safari' }],
  workers: 1,
  retries: 2,
  timeout: 90_000,
});

export default {
  ...config,
  expect: {
    toMatchSnapshot: { maxDiffPixelRatio: 0.0002, threshold: 0.25 },
  },
  updateSnapshots: 'none',
};
