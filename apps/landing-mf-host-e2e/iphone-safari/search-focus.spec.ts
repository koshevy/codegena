import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding, scrollToFeatureProgress } from './landing-safari';
import {
  captureSettledKeyboard,
  focusSafariSearchInput,
  tapSafariControl,
  typeSafariSearchQuery,
  waitForFullSafariKeyboard,
} from './safari-native-surface';
import { type RectMask, withScreenShotMasks } from './with-screenshot-masks';

const searchPlaceholder = 'Try something like "PublicEvent"';

const searchKeyboardMasks: readonly RectMask[] = [
  {
    left: 1106,
    top: 410,
    input: { create: { width: 28, height: 880, channels: 4, background: '#000000' } },
  },
  {
    left: 0,
    top: 1638,
    input: { create: { width: 1206, height: 146, channels: 4, background: '#000000' } },
  },
];

interface SafariViewport {
  offsetLeft: number;
  scale: number;
  scrollY: number;
  width: number;
}

async function scrollToSearch(page: Page, screen: Screen): Promise<void> {
  await screen.swipe('up', { distance: 180, startX: 29, startY: 490 });
  await scrollToFeatureProgress(page, 0.09);
  await screen.getByRole('button', {
    name: 'Expand code example activity/api-request.ts',
  }).waitFor({ state: 'visible' });
  await scrollToFeatureProgress(page, 0.71);

  await expect.poll(() => page.evaluate(() => {
    const trigger = document.querySelector('.SearchIllustration__action button');

    if (!trigger) {
      return false;
    }

    const { left, top, width, height } = trigger.getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);

    return trigger.contains(hit);
  })).toBe(true);
}

async function expectSearchBackdropBehindToolbar(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(() => {
    const backdrop = document.querySelector('.SearchDrawer__root .MuiBackdrop-root');
    const viewport = window.visualViewport;

    if (!backdrop || !viewport) {
      return null;
    }

    const visibleBottom = viewport.offsetTop + viewport.height;
    const hit = document.elementFromPoint(viewport.width / 2, visibleBottom - 2);
    const layoutBottom = Math.max(visibleBottom, window.innerHeight);

    return {
      coversVisibleEdge: backdrop.contains(hit),
      extendsBehindToolbar: backdrop.getBoundingClientRect().bottom >= layoutBottom + 32,
    };
  }), {
    message: 'The search backdrop shades the page behind Safari’s toolbar',
  }).toMatchObject({ coversVisibleEdge: true, extendsBehindToolbar: true });
}

test.use({ video: 'on' });

test('iPhone Safari search keeps its scale with the keyboard open', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const readViewport = (): Promise<SafariViewport> => page.evaluate(() => {
    const viewport = window.visualViewport;

    if (!viewport) {
      throw new Error('Safari did not report a visual viewport.');
    }

    return {
      offsetLeft: viewport.offsetLeft,
      scale: viewport.scale,
      scrollY: window.scrollY,
      width: viewport.width,
    };
  });

  await scrollToSearch(page, screen);

  const trigger = page.getByRole('button', {
    name: 'Try searching GitHub’s API',
    exact: true,
  });

  const before = await readViewport();
  const triggerBefore = await trigger.boundingBox();

  expect(triggerBefore).not.toBeNull();
  // Use native taps so Safari applies the same focus and zoom as on the phone.
  await tapSafariControl(page, screen, trigger);

  const dialog = page.getByRole('dialog', {
    name: 'Search generated files and directories',
  });

  const searchInput = dialog.getByRole('combobox');

  await dialog.waitFor({ state: 'visible' });
  await searchInput.waitFor({ state: 'visible' });
  await focusSafariSearchInput(page, screen, searchPlaceholder);
  await expect.poll(() => screen.keyboard.isVisible()).toBe(true);
  await expect.poll(() => page.evaluate(() => {
    const input = document.activeElement;

    return input instanceof HTMLInputElement && input.getAttribute('role') === 'combobox';
  })).toBe(true);

  const inputFontSize = await page.evaluate(() => {
    const input = document.querySelector('[role="dialog"] input[role="combobox"]');

    return input ? Number(getComputedStyle(input).fontSize.replace('px', '')) : 0;
  });

  expect(inputFontSize, 'The focused input uses a size Safari can read at 1×')
    .toBeGreaterThanOrEqual(16);

  await expectSearchBackdropBehindToolbar(page);

  if (await searchInput.getAttribute('aria-expanded') === 'false') {
    await device.driver.pressKeys(['down']);
  }

  await dialog.getByRole('option').first().waitFor({ state: 'visible', timeout: 20_000 });
  await waitForFullSafariKeyboard(page, screen);

  const keyboardScreenshot = await captureSettledKeyboard(screen);

  playwrightExpect(
    await withScreenShotMasks(keyboardScreenshot, screen, page, searchKeyboardMasks, 4),
  ).toMatchSnapshot('search-with-native-keyboard.png');

  const focused = await readViewport();

  expect(focused.scale).toBe(before.scale);
  expect(focused.width).toBe(before.width);
  expect(focused.offsetLeft).toBe(before.offsetLeft);

  // Tap the exposed backdrop beside the results, outside the suggestions list.
  await screen.tap(12, 350);
  await dialog.waitFor({ state: 'hidden' });
  await expect.poll(() => screen.keyboard.isVisible()).toBe(false);

  // Safari can shift the document offset without moving the pinned chapter.
  await expect.poll(() => trigger.boundingBox()).toEqual(triggerBefore);

  const restored = await readViewport();

  expect(restored.scale).toBe(before.scale);
  expect(restored.width).toBe(before.width);
  expect(restored.offsetLeft).toBe(before.offsetLeft);

  await screen.swipe('down', { distance: 180, startX: 29, startY: 330 });
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeLessThan(restored.scrollY);
});

test('iPhone Safari keeps search excerpt line numbers inside the gutter', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);

  await scrollToSearch(page, screen);
  await tapSafariControl(page, screen, page.getByRole('button', {
    name: 'Try searching GitHub’s API',
    exact: true,
  }));

  const dialog = page.getByRole('dialog', {
    name: 'Search generated files and directories',
  });

  await dialog.getByRole('combobox').waitFor({ state: 'visible' });

  const input = screen.getByPlaceholder(searchPlaceholder);

  await focusSafariSearchInput(page, screen, searchPlaceholder);
  await typeSafariSearchQuery(screen, 'Event');
  await expect.poll(() => screen.keyboard.isVisible()).toBe(true);

  const result = dialog.getByRole('option', { name: /IssuesListEvents/ }).first();

  const excerpt = result.getByRole('list', { name: 'Matching code excerpt' });

  await excerpt.waitFor({ state: 'visible' });

  const inputBounds = await input.boundingBox();

  expect(inputBounds).not.toBeNull();

  const layout = await page.evaluate(() => {
    const excerpts = document.querySelectorAll('[aria-label="Matching code excerpt"]');
    const viewport = [...excerpts].find((element) => (
      element.textContent?.includes('export namespace IssuesListEvents')
    ));
    const column = viewport?.closest('.SearchSuggestionsCodeSnippet__panel')
      ?.querySelector('.SearchSuggestionsCodeSnippet__gutterColumn');

    const results = viewport?.closest('[role="listbox"]');

    if (!viewport || !column || !results) {
      throw new Error('The search excerpt has no results list or gutter column.');
    }

    results.scrollTop += viewport.getBoundingClientRect().top
      - results.getBoundingClientRect().top;
    viewport.scrollLeft = viewport.scrollWidth;

    const columnBounds = column.getBoundingClientRect();
    const codeBounds = viewport.getBoundingClientRect();
    const gutters = column.querySelectorAll('.SearchSuggestionsCodeSnippet__gutter');
    const lines = viewport.querySelectorAll('[role="listitem"]');

    return {
      scrollLeft: viewport.scrollLeft,
      columnBackground: getComputedStyle(column).backgroundColor,
      columnSeparation: Math.abs(columnBounds.right - codeBounds.left),
      gutters: Array.from(gutters, (gutter, index) => {
        const { right, top } = gutter.getBoundingClientRect();
        const divider = gutter.lastElementChild?.getBoundingClientRect();
        const lineNumber = gutter.firstElementChild;

        if (!divider || !lineNumber || !lines[index]) {
          throw new Error('The search excerpt is missing a line, number or divider.');
        }

        return {
          alignment: Math.abs(top - lines[index].getBoundingClientRect().top),
          numberColor: getComputedStyle(lineNumber).color,
          overhang: Math.max(divider.right, lineNumber.getBoundingClientRect().right)
            - right,
        };
      }),
    };
  });

  await expect.poll(async () => {
    const bounds = await input.boundingBox();

    return bounds?.y;
  }, { message: 'Scrolling an excerpt keeps the native search field in place' })
    .toBe(inputBounds?.y);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page, [], 4),
  ).toMatchSnapshot(
    'search-excerpt-after-horizontal-scroll.png',
  );
  expect(layout.scrollLeft).toBeGreaterThan(40);
  expect(layout.columnBackground).toMatch(/^rgba\([^)]*, 0\.[1-9]*[0-9]+\)$/);
  expect(layout.columnSeparation).toBeLessThan(1);
  expect(layout.gutters).toHaveLength(3);

  for (const gutter of layout.gutters) {
    expect(gutter.alignment).toBeLessThan(1);
    expect(gutter.numberColor).toMatch(/^rgba\(/);
    expect(gutter.overhang, 'The gutter contains the line number and divider')
      .toBeLessThan(1);
  }
});
