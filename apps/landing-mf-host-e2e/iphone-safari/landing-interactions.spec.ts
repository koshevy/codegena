import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import {
  dismissCookieNotice,
  expectFeatureProgress,
  openFreshSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';
import { withScreenShotMasks } from './with-screenshot-masks';

test('iPhone Safari stays aligned after closing the navigation menu', async ({
  device,
  request,
  screen,
}) => {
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
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'hero-after-sideways-swipes.png',
  );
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
}) => {
  const { page } = await openFreshSafariLanding(device, request);

  await dismissCookieNotice(page, screen);

  const peels = [
    {
      kicker: '01 / JSON SCHEMA',
      snapshot: 'expanded-json-schema.png',
      progress: 0.025,
      expand: /^Expand code example /,
      collapse: /^Collapse code example /,
      dialog: /^code example: /,
    },
    {
      kicker: '02 / CLI',
      isCli: true,
      snapshot: 'expanded-cli.png',
      progress: 0.4,
      expand: 'Expand CLI terminal',
      collapse: 'Collapse CLI terminal',
      dialog: 'CLI terminal output',
    },
  ];

  await page.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });

  const safariTabs = screen.getByTestId('TabOverviewButton');

  for (const {
    kicker, expand, collapse, dialog, progress, snapshot, isCli,
  } of peels) {
    await scrollToFeatureProgress(page, progress);
    await page.getByText(kicker, { exact: true }).waitFor({ state: 'visible' });
    await screen.swipe('up', { distance: 32, duration: 450, startX: 28, startY: 330 });

    if (!(await safariTabs.isVisible())) {
      await screen.getByTestId('TabBarItemTitle').tap();
    }

    await safariTabs.waitFor({ state: 'visible' });

    await scrollToFeatureProgress(page, progress);
    await expectFeatureProgress(page, progress);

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
    await expect.poll(() => drawer.getAttribute('data-transition-state'))
      .toBe('entered');
    await safariTabs.waitFor({ state: 'visible' });

    if (isCli) {
      await drawer.getByRole('img', { name: 'Codegena CLI greeting' })
        .waitFor({ state: 'visible' });

      await expect.poll(() => drawer.locator('.TerminalImitatorBody__output').count())
        .toBe(0);
    }
    else {
      // The iPhone 17 baseline starts the JSON Schema drawer at image row 900.
      const pixelRatio = await page.evaluate(() => window.devicePixelRatio);

      await expect.poll(async () => {
        const [panel, webButton, nativeButton] = await Promise.all([
          drawer.boundingBox(),
          anchor.web.boundingBox(),
          anchor.native.boundingBox(),
        ]);

        if (!panel || !webButton || !nativeButton) {
          return null;
        }

        const buttonTop = nativeButton.y * webButton.width / nativeButton.width;

        return Math.round((buttonTop + panel.y - webButton.y) * pixelRatio);
      }, {
        message: 'The JSON Schema drawer matches its baseline screen position',
      }).toBe(900);
    }

    const frame = await captureSafariFrame(page, screen, anchor);

    playwrightExpect(
      await withScreenShotMasks(frame.body, screen, page),
    ).toMatchSnapshot(snapshot);

    const chrome = await sampleSafariChrome(page, frame);

    expect(chrome.topSeam, `${kicker} paints behind the status bar`)
      .toBeLessThan(14);
    await anchor.native.tap();
    await drawer.waitFor({ state: 'hidden' });
    await toggle.waitFor({ state: 'visible' });
  }
});
