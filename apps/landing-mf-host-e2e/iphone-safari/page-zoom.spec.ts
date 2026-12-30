import { expect, test } from '@mobilewright/test';
import type { Device, Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding, tapSafariPoint } from './landing-safari';
import { tapHeroPlayground } from './safari-native-surface';
import { withScreenShotMasks } from './with-screenshot-masks';

async function spreadTwoFingers(device: Device): Promise<void> {
  const endpoint = process.env['MOBILECLI_RPC_URL'];

  if (!endpoint) {
    throw new Error('The iPhone Safari simulator bridge is required.');
  }

  // The Mobilewright gesture adapter only supports one finger.
  const response = await fetch(endpoint, {
    body: JSON.stringify({
      id: 1,
      jsonrpc: '2.0',
      method: 'device.io.pinch',
      params: {
        deviceId: device.id,
        direction: 'out',
        x: 190,
        y: 450,
        distance: 100,
        duration: 450,
      },
    }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
    signal: AbortSignal.timeout(5_000),
  });

  expect(await response.json()).toMatchObject({ result: { status: 'ok' } });
}

async function pinchAndMeasurePageScale(page: Page, device: Device): Promise<number> {
  await page.evaluate(() => {
    const viewport = window.visualViewport;

    if (!viewport) {
      throw new Error('Safari did not expose its visual viewport.');
    }

    const root = document.documentElement;

    root.dataset['peakPageScale'] = String(viewport.scale);
    viewport.addEventListener('resize', () => {
      const previousScale = Number(root.dataset['peakPageScale']);

      root.dataset['peakPageScale'] = String(Math.max(previousScale, viewport.scale));
    });
  });
  await spreadTwoFingers(device);

  return page.evaluate(() => Math.max(
    Number(document.documentElement.dataset['peakPageScale']),
    window.visualViewport?.scale ?? Number.NaN,
  ));
}

test('Safari keeps the landing at its initial scale during a two-finger pinch', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await page.getByRole('region', { name: 'Welcome', exact: true })
    .waitFor({ state: 'visible' });

  expect(await pinchAndMeasurePageScale(page, device)).toBe(1);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'landing-after-pinch.png',
  );
});

async function openGraph(page: Page, screen: Screen): Promise<void> {
  const graphButton = page.getByRole('button', { name: 'Graph', exact: true });

  await graphButton.waitFor({ state: 'visible' });

  const button = await graphButton.boundingBox();

  if (!button) {
    throw new Error('The Graph button has no visible hit target.');
  }

  await tapSafariPoint(page, screen, {
    x: button.x + button.width / 2,
    y: button.y + button.height / 2,
  });
  await page.locator('.react-flow__node').first().waitFor({ state: 'visible' });
}

test('Safari pinches the Playground graph without zooming the page', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await tapHeroPlayground(page, screen);
  await openGraph(page, screen);

  const readGraphScale = (): Promise<number> => page.evaluate(() => {
    const graph = document.querySelector('.react-flow__viewport');

    if (!graph) {
      throw new Error('The Playground graph viewport is missing.');
    }

    const matrix = new DOMMatrix(getComputedStyle(graph).transform);

    return matrix.a;
  });

  // Wait for the graph to fit the 1Password fixture from its default 1x scale.
  await expect.poll(readGraphScale).toBeLessThan(1);

  const initialScale = await readGraphScale();
  const peakPageScale = await pinchAndMeasurePageScale(page, device);

  await expect.poll(readGraphScale).toBeGreaterThan(initialScale);
  expect(peakPageScale).toBe(1);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'graph-after-pinch.png',
  );
});
