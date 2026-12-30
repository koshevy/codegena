import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import {
  expectFeatureProgress,
  openReturningSafariLanding,
  scrollToFeatureProgress,
  waitForUnifiedUiHeading,
} from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';
import {
  createPlaygroundClickCueMask,
  withScreenShotMasks,
} from './with-screenshot-masks';

const openMenu = 'Open navigation menu';
const closeMenu = 'Close navigation menu';
const wordmarkSelector = '[data-playground-status-artwork] svg';

function setWordmarkVisibility(page: Page, visibility: '' | 'hidden'): Promise<void> {
  return page.evaluate(async ({ selector, value }) => {
    const wordmark = document.querySelector<SVGElement>(selector);

    if (!wordmark) {
      throw new Error('The Playground wordmark is missing.');
    }

    wordmark.style.visibility = value;
    await new Promise<void>((resolve) => requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    }));
  }, { selector: wordmarkSelector, value: visibility });
}

function wordmarkCoverage(
  visible: readonly number[],
  hidden: readonly number[],
): number {
  return visible.filter((green, index) => Math.abs(green - hidden[index]) > 12)
    .length / visible.length;
}

test('Safari paints Playground and its menu behind the browser bars', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');
  const layout = page.getByRole('main', { name: 'Specification playground' });

  const progress = 16 / 17;

  await scrollToFeatureProgress(page, progress);
  await expect.poll(() => page.evaluate(() => (
    document.querySelector<HTMLElement>('.FeatureSections__stage')
      ?.dataset['unifiedUiCovered']
  ))).toBe('true');

  await waitForUnifiedUiHeading(page);
  await expectFeatureProgress(page, progress);

  const unifiedUi = await captureSafariFrame(page, screen, openMenu);

  const cueMask = createPlaygroundClickCueMask({ left: 1097, top: 1974, bottom: 2074 });

  playwrightExpect(
    await withScreenShotMasks(unifiedUi.body, screen, page, [cueMask]),
  ).toMatchSnapshot('unified-ui-behind-status-bar.png');

  await screen.getByRole('button', { name: /^1Password small API set/ }).tap();
  await layout.getByRole('button', { name: openMenu }).waitFor({ state: 'visible' });

  const wordmark = page.locator(wordmarkSelector);
  const ready = await captureSafariFrame(page, screen, openMenu);

  playwrightExpect(await withScreenShotMasks(ready.body, screen, page)).toMatchSnapshot(
    'wordmark-behind-status-controls.png',
  );

  await setWordmarkVisibility(page, 'hidden');

  const unbranded = await captureSafariFrame(page, screen, openMenu);

  await setWordmarkVisibility(page, '');
  await screen.swipe('up', { distance: 465, duration: 270, startX: 215, startY: 688 });
  await screen.swipe('down', { distance: 328, duration: 520, startX: 170, startY: 202 });

  const afterSwipes = await captureSafariFrame(page, screen, openMenu);

  playwrightExpect(
    await withScreenShotMasks(afterSwipes.body, screen, page),
  ).toMatchSnapshot(
    'wordmark-and-toolbar-after-swipes.png',
  );

  await expect.poll(() => page.evaluate((selector) => {
    const logo = document.querySelector(selector);
    const toolbar = document.querySelector('[aria-label="Playground toolbar"]');
    const viewport = window.visualViewport;

    return logo && toolbar && viewport
      && logo.getBoundingClientRect().bottom < viewport.offsetTop
      && Math.abs(toolbar.getBoundingClientRect().top - viewport.offsetTop) <= 1;
  }, wordmarkSelector)).toBe(true);

  await screen.getByRole('button', { name: openMenu }).tap();

  const menu = page.getByRole('region', { name: 'Navigation overlay' });
  const returnLink = menu.getByRole('link', { name: 'Return to landing', exact: true });

  await returnLink.waitFor({ state: 'visible' });
  await wordmark.waitFor({ state: 'hidden' });

  const drawer = await captureSafariFrame(page, screen, closeMenu);

  playwrightExpect(await withScreenShotMasks(drawer.body, screen, page)).toMatchSnapshot(
    'playground-menu-behind-bars.png',
  );

  const hidden = await sampleSafariChrome(page, unbranded, true);

  for (const frame of [ready, afterSwipes]) {
    const chrome = await sampleSafariChrome(page, frame, true);

    expect(wordmarkCoverage(chrome.wordmark, hidden.wordmark)).toBeGreaterThan(0.03);
    expect(chrome.bottomSeam).toBeLessThan(5);
  }

  const menuChrome = await sampleSafariChrome(page, drawer);

  expect(menuChrome.topSeam).toBeLessThan(5);
  expect(menuChrome.topContrast).toBeLessThan(5);
  expect(menuChrome.bottomSeam).toBeLessThan(5);

  const unifiedChrome = await sampleSafariChrome(page, unifiedUi);

  expect(unifiedChrome.topSeam).toBeLessThan(13);
  expect(unifiedChrome.topContrast).toBeGreaterThan(12);

  await screen.getByRole('button', { name: closeMenu }).tap();
  await menu.waitFor({ state: 'hidden' });

  const closed = await captureSafariFrame(page, screen, openMenu);
  const closedChrome = await sampleSafariChrome(page, closed, true);

  expect(wordmarkCoverage(closedChrome.wordmark, hidden.wordmark)).toBeGreaterThan(0.03);
  await screen.getByRole('button', { name: openMenu }).tap();
  await returnLink.waitFor({ state: 'visible' });
  await screen.getByRole('link', { name: /^Return to landing$/ }).tap();
  await layout.waitFor({ state: 'hidden' });

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  const restoredPosition = await page.evaluate(() => window.scrollY);

  await screen.swipe('down', { distance: 180, startX: 24, startY: 400 });
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeLessThan(restoredPosition);
});
