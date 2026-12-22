import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import {
  dismissCookieNotice,
  openFreshSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';

test('iPhone Safari stays aligned after closing the navigation menu', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const { page } = await openFreshSafariLanding(device, request);

  await dismissCookieNotice(page, screen);
  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();
  await page.getByRole('region', { name: 'Navigation overlay' })
    .waitFor({ state: 'visible' });
  await screen.getByRole('button', { name: 'Close navigation menu' }).tap();

  const readHorizontalPosition = (): Promise<number> => page.evaluate(() => (
    Math.max(
      Math.abs(window.scrollX),
      Math.abs(window.visualViewport?.pageLeft ?? 0),
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
  ));

  for (const [direction, startX] of [['left', 315], ['right', 75]] as const) {
    await screen.swipe(direction, { distance: 225, startX, startY: 420 });

    expect(await readHorizontalPosition(), `After swiping ${direction}`).toBeLessThan(1);
  }

  await page.getByRole('heading', { name: /^Codegena — OpenAPI and JSON Schema/ })
    .waitFor({ state: 'visible' });
  await attachSafariScreenshot(testInfo, screen, 'Hero after sideways swipes');
});

async function expectPaddedHeaderToggle(
  page: Page,
  expandLabel: string,
): Promise<void> {
  const readHeaderPoint = (): Promise<{
    x: number;
    y: number;
    ready: boolean;
  } | null> => (
    page.evaluate((name) => {
      const button = document.querySelector(`button[aria-label="${name}"]`);
      const header = button?.closest('.SlideWindow__header, .TerminalImitator__header');

      if (!button || !header) {
        return null;
      }

      const bounds = header.getBoundingClientRect();

      // Tap the frame just above the filename, outside the text row.
      const x = bounds.left + button.getBoundingClientRect().width / 2;
      const y = bounds.top + 3;

      const hit = document.elementFromPoint(x, y);

      return {
        x,
        y,
        ready: button.contains(hit),
        hit: hit?.getAttribute('class'),
        viewport: window.visualViewport?.height,
        buildContainsPortraitNotice: !!document.querySelector('.PortraitNotice'),
      };
    }, expandLabel)
  );

  await expect.poll(readHeaderPoint, {
    message: `The ${expandLabel} toggle covers the upper padding of its header`,
  }).toMatchObject({ ready: true });
}

test('iPhone Safari opens JSON Schema and CLI peels with one header tap each', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const { page } = await openFreshSafariLanding(device, request);

  await dismissCookieNotice(page, screen);

  const peels = [
    {
      kicker: '01 / JSON SCHEMA',
      progress: 0.025,
      expand: /^Expand code example /,
      collapse: /^Collapse code example /,
      dialog: /^code example: /,
    },
    {
      kicker: '02 / CLI',
      progress: 0.4,
      expand: 'Expand CLI terminal',
      collapse: 'Collapse CLI terminal',
      dialog: 'CLI terminal output',
    },
  ];

  await page.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });

  for (const { kicker, expand, collapse, dialog, progress } of peels) {
    await scrollToFeatureProgress(page, progress);
    await page.getByText(kicker, { exact: true }).waitFor({ state: 'visible' });
    await screen.swipe('up', { distance: 32, duration: 450, startX: 28, startY: 330 });

    const toggle = page.getByRole('button', { name: expand });

    await expect.poll(() => toggle.isVisible(), { message: kicker }).toBe(true);

    const label = await toggle.getAttribute('aria-label');

    await expectPaddedHeaderToggle(page, label ?? '');
    await screen.getByRole('button', { name: expand }).tap();

    const drawer = page.getByRole('dialog', { name: dialog });

    await expect.poll(() => drawer.isVisible(), { timeout: 4000 }).toBe(true);

    const close = { name: collapse };
    const anchor = {
      native: screen.getByRole('button', close),
      web: drawer.getByRole('button', close),
    };

    await expect.poll(() => page.evaluate(() => {
      const backdrop = document.querySelector('[data-peel-drawer] .MuiBackdrop-root');

      return backdrop ? Number(getComputedStyle(backdrop).opacity) : 0;
    }), { message: 'The expanded example backdrop finishes entering' }).toBe(1);

    const frame = await captureSafariFrame(page, screen, anchor);
    const chrome = await sampleSafariChrome(page, frame);

    expect(chrome.topSeam, `${kicker} paints behind the status bar`)
      .toBeLessThan(14);
    await testInfo.attach(kicker, { body: frame.body, contentType: 'image/png' });
    await anchor.native.tap();
    await drawer.waitFor({ state: 'hidden' });
    await toggle.waitFor({ state: 'visible' });
  }
});
