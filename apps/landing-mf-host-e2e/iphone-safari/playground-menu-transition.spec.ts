import { expect, test } from '@mobilewright/test';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding } from './landing-safari';
import { tapHeroPlayground } from './safari-native-surface';
import { withScreenShotMasks } from './with-screenshot-masks';

interface MenuFrames {
  settled: boolean;
  detachedCloseButton: boolean;
  prematureWordmarkHide: boolean;
  toolbarShift: number;
  slide: number[];
}

test('Safari opens the Playground navigation without a detached close button', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await tapHeroPlayground(page, screen);
  await page.getByRole('group', { name: 'Playground panel' })
    .waitFor({ state: 'visible' });

  const openerName = { name: 'Open navigation menu' };
  const closeName = { name: 'Close navigation menu' };
  const opener = await page.getByRole('button', openerName).boundingBox();

  await page.evaluate(() => {
    const toolbar = document.querySelector('[aria-label="Playground toolbar"]');

    if (!toolbar) {
      throw new Error('The Playground toolbar is missing.');
    }

    const initialTop = toolbar.getBoundingClientRect().top;
    const samples: MenuFrames = {
      settled: false,
      detachedCloseButton: false,
      prematureWordmarkHide: false,
      toolbarShift: 0,
      slide: [],
    };
    const deadline = window.performance.now() + 10_000;

    function measure(): void {
      const menu = document.querySelector('[aria-label="Playground navigation"]');
      const closeControl = menu?.querySelector('[aria-label="Close navigation menu"]');
      const paper = menu?.querySelector('.MuiDrawer-paper')?.getBoundingClientRect();
      const link = menu?.querySelector('nav a');
      const wordmark = document.querySelector('[data-playground-status-artwork] svg');
      const currentTop = document.querySelector('[aria-label="Playground toolbar"]')
        ?.getBoundingClientRect().top;

      if (currentTop !== undefined) {
        const shift = Math.abs(currentTop - initialTop);

        samples.toolbarShift = Math.max(samples.toolbarShift, shift);
      }

      if (closeControl && (!paper || !link)) {
        samples.detachedCloseButton = true;
      }

      if (!menu && wordmark && getComputedStyle(wordmark).visibility === 'hidden') {
        samples.prematureWordmarkHide = true;
      }

      if (paper) {
        samples.slide.push(paper.left);
      }

      if (paper && Math.abs(paper.left) <= 1) {
        samples.settled = true;
      }

      if (samples.settled || window.performance.now() >= deadline) {
        document.documentElement.dataset['menuFrames'] = JSON.stringify(samples);

        return;
      }

      window.requestAnimationFrame(measure);
    }

    window.requestAnimationFrame(measure);
  });
  await screen.getByRole('button', openerName).tap();
  await expect.poll(() => page.evaluate(() => (
    !!document.documentElement.dataset['menuFrames']
  ))).toBe(true);

  const frames = await page.evaluate((): MenuFrames => (
    JSON.parse(document.documentElement.dataset['menuFrames'] ?? '{}')
  ));
  const close = page.getByRole('button', closeName);

  expect(frames.settled).toBe(true);
  expect(frames.detachedCloseButton).toBe(false);
  expect(frames.prematureWordmarkHide).toBe(false);
  expect(frames.toolbarShift).toBeLessThanOrEqual(1);
  expect(frames.slide.some((left) => left > 8 && left < 394)).toBe(true);
  expect(await close.boundingBox()).toEqual(opener);

  await info.attach('Embedded menu frame measurements', {
    body: Buffer.from(JSON.stringify(frames)), contentType: 'application/json',
  });

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'playground-navigation-after-slide.png',
  );
});
