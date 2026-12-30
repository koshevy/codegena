import { MobilecliDriver } from '@mobilewright/driver-mobilecli';
import { Screen } from 'mobilewright';
import { join } from 'node:path';

async function closeOpenTabs(driver: MobilecliDriver): Promise<void> {
  await driver.launchApp('com.apple.mobilesafari');

  const screen = new Screen(driver);
  const tabs = screen.getByTestId('TabOverviewButton');
  const overview = screen.getByTestId('TabOverview');
  const address = screen.getByTestId('TabBarItemTitle');

  if (await screen.keyboard.isVisible()) {
    await screen.getByRole('button', { name: /^(done|hide keyboard)$/i }).tap();
  }

  await tabs.or(overview).or(address).waitFor({ state: 'visible' });

  if (await overview.isVisible()) {
    await screen.getByTestId('DoneButton').tap();
  }

  if (!(await tabs.isVisible({ timeout: 1_000 }))) {
    await address.tap();
  }

  await tabs.longPress();

  const closeAll = screen.getByRole('button', {
    name: /^Close (?:Both|All(?: \d+)?|\d+) Tabs$/,
  });

  if (await closeAll.isVisible({ timeout: 1_000 })) {
    await closeAll.tap();

    const confirmation = screen.getByTestId('ConfirmCloseAllTabsAlert');

    await confirmation.getByTestId('CloseAllTabsButton').tap();
    await confirmation.waitFor({ state: 'hidden' });
  }
  else {
    await screen.getByLabel('Close This Tab', { exact: true }).tap();
  }
}

export default async function closeSafariTabs(): Promise<void> {
  const url = process.env['MOBILECLI_URL'];

  if (!url) {
    throw new Error('Run iPhone Safari through the project’s Docker target.');
  }

  const driver = new MobilecliDriver({
    url,
    mobilecliPath: join(import.meta.dirname, 'remote-mobilecli.mts'),
    autoStart: false,
  });

  const devices = await driver.listDevices({ platform: 'ios', state: 'online' });
  const simulators = devices.filter(({ name, type }) => (
    name === 'iPhone 17' && type === 'simulator'
  ));

  if (simulators.length !== 1) {
    throw new Error('Expected exactly one online iPhone 17 simulator.');
  }

  const [{ id: deviceId }] = simulators;

  await driver.connect({ platform: 'ios', deviceId, deviceType: 'simulator' });

  try {
    await closeOpenTabs(driver);
  }
  finally {
    await driver.disconnect();
  }
}
