import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import assert from 'node:assert/strict';
import { expect as playwrightExpect } from 'playwright/test';

import {
  nativeSafariPoint,
  openReturningSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import {
  captureSafariFrame,
  focusSafariSearchInput,
  paintedPixelFraction,
  sampleSafariChrome,
  tapHeroPlayground,
  tapSafariControl,
  typeSafariSearchQuery,
} from './safari-native-surface';
import { type RectMask, withScreenShotMasks } from './with-screenshot-masks';

const searchDialog = 'Search generated files and directories';
const landingTrigger = 'Try searching GitHub’s API';
const landingPlaceholder = 'Try something like "PublicEvent"';
const playgroundPlaceholder = 'Search files, directories…';

const searchOpenMasks: readonly RectMask[] = [
  {
    left: 42,
    top: 2442,
    input: { create: { width: 1122, height: 156, channels: 4, background: '#000000' } },
  },
];

async function checkStatusPanel(
  page: Page,
  screen: Screen,
  placeholder: string,
  snapshot: string,
  { masks, caretPadding }: { masks?: readonly RectMask[]; caretPadding?: number } = {},
): Promise<void> {
  const dialog = page.getByRole('dialog', { name: searchDialog });
  const input = dialog.getByRole('combobox');

  await input.waitFor({ state: 'visible' });
  await dialog.getByRole('option').first().waitFor({ state: 'visible' });

  const anchor = { native: screen.getByPlaceholder(placeholder), web: input };
  const frame = await captureSafariFrame(page, screen, anchor);

  playwrightExpect(
    await withScreenShotMasks(frame.body, screen, page, masks, caretPadding),
  ).toMatchSnapshot(snapshot);

  const painted = await sampleSafariChrome(page, frame, true);

  expect.soft(painted.topSeam, 'The drawer joins its status-bar paint smoothly')
    .toBeLessThan(14);

  // Safari uses a solid status-bar fill at the document start.
  if (await page.evaluate(() => window.scrollY <= 0)) {
    expect.soft(painted.topContrast, 'The native status bar has a solid fill at the top')
      .toBeLessThan(14);

    return;
  }

  await page.evaluate(async () => {
    const style = document.createElement('style');

    style.id = 'ignore-search-status-panel';
    style.textContent = '.SearchDrawer__root .MuiBackdrop-root::before'
      + ' { visibility: hidden !important; }';
    document.head.append(style);
    await new Promise<void>((resolve) => requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    }));
  });

  const referenceFrame = await captureSafariFrame(page, screen, anchor);

  await page.evaluate(() => {
    document.getElementById('ignore-search-status-panel')?.remove();
  });

  const reference = await sampleSafariChrome(page, referenceFrame, true);

  expect.soft(
    paintedPixelFraction(painted.wordmark, reference.wordmark),
    'The drawer paint reaches the native status bar',
  ).toBeGreaterThan(0.1);
}

function readViewportHeight(page: Page): Promise<number> {
  return page.evaluate(() => window.visualViewport?.height ?? 0);
}

async function typeSearch(
  page: Page,
  screen: Screen,
  placeholder: string,
  query: string,
): Promise<void> {
  await focusSafariSearchInput(page, screen, placeholder);
  await typeSafariSearchQuery(screen, query);
}

async function observeSearchPress(page: Page): Promise<void> {
  await page.evaluate(() => {
    const button = document.querySelector('.SearchIllustration__action button');
    const icon = button?.querySelector('svg');

    if (!button || !icon) {
      throw new Error('The landing search button is missing.');
    }

    const before = icon.getBoundingClientRect();
    let shift = 0;
    let activeFrames = 0;

    function observe(): void {
      if (icon && button?.matches(':active')) {
        const { x, y, width, height } = icon.getBoundingClientRect();

        shift = Math.max(
          shift,
          Math.abs(x - before.x),
          Math.abs(y - before.y),
          Math.abs(width - before.width),
          Math.abs(height - before.height),
        );
        activeFrames += 1;
      }

      frame = requestAnimationFrame(observe);
    }

    let frame = 0;

    const stop = (): void => {
      cancelAnimationFrame(frame);
      document.body.dataset['searchPress'] = JSON.stringify({ activeFrames, shift });
    };

    button.addEventListener('touchstart', () => {
      frame = requestAnimationFrame(observe);
    }, { once: true, passive: true });
    button.addEventListener('touchend', stop, { once: true, passive: true });
    button.addEventListener('touchcancel', stop, { once: true, passive: true });
  });
}

test('Safari keeps the landing search icon steady and paints its status panel', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);

  await screen.swipe('up', { distance: 180, startX: 29, startY: 490 });
  await scrollToFeatureProgress(page, 0.09);
  await screen.getByRole('button', {
    name: 'Expand code example activity/api-request.ts',
  }).waitFor({ state: 'visible' });
  await scrollToFeatureProgress(page, 0.71);

  const trigger = page.getByRole('button', { name: landingTrigger });
  const viewportHeight = await readViewportHeight(page);

  await trigger.waitFor({ state: 'visible' });

  const bounds = await trigger.boundingBox();

  assert(bounds, 'The landing search button has no bounds.');

  const { x, y } = await nativeSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });

  await observeSearchPress(page);
  await screen.longPress(x, y, 260);

  const readPress = (): Promise<string | null> => page.evaluate(() => (
    document.body.dataset['searchPress'] ?? null
  ));

  await expect.poll(readPress).toBeTruthy();

  const measurement = JSON.parse(await readPress() ?? '{}') as {
    activeFrames: number;
    shift: number;
  };

  expect.soft(measurement.activeFrames).toBeGreaterThan(0);
  expect.soft(measurement.shift, 'The icon stays still during the native press')
    .toBeLessThan(0.5);

  await checkStatusPanel(
    page, screen, landingPlaceholder, 'landing-search-open.png', {
      masks: searchOpenMasks, caretPadding: 3,
    },
  );
  await typeSearch(page, screen, landingPlaceholder, 'Eve');
  await expect.poll(() => readViewportHeight(page)).toBeLessThan(viewportHeight - 100);
  await checkStatusPanel(
    page, screen, landingPlaceholder, 'landing-search-with-keyboard.png',
  );
});

test('Safari paints the Playground search panel behind the status bar', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);

  await tapHeroPlayground(page, screen);
  await page.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible', timeout: 45_000 });

  const viewportHeight = await readViewportHeight(page);

  await tapSafariControl(page, screen, page.getByRole('button', {
    name: 'Search in files and directories', exact: true,
  }));

  await checkStatusPanel(
    page, screen, playgroundPlaceholder, 'playground-search-open.png', {
      masks: searchOpenMasks, caretPadding: 3,
    },
  );
  await typeSearch(page, screen, playgroundPlaceholder, 'error');
  await expect.poll(() => readViewportHeight(page)).toBeLessThan(viewportHeight - 100);

  await checkStatusPanel(
    page, screen, playgroundPlaceholder, 'playground-search-with-keyboard.png',
  );
});
