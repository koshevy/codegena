import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding, tapSafariPoint } from './landing-safari';
import {
  captureSafariFrame,
  captureSettledKeyboard,
  focusSafariSearchInput,
  encodeSafariFrame,
  tapHeroPlayground,
  typeSafariSearchQuery,
  waitForFullSafariKeyboard,
} from './safari-native-surface';
import {
  type RectMask,
  waitForMonacoEditor,
  withScreenShotMasks,
} from './with-screenshot-masks';

const searchName = 'Search in files and directories';
const filePath = '_common/error-response.ts';
const searchDialog = 'Search generated files and directories';

const dropdownScrollbarMask: RectMask = {
  left: 1106,
  top: 410,
  input: { create: { width: 28, height: 880, channels: 4, background: '#000000' } },
};

const searchKeyboardMasks: readonly RectMask[] = [
  // The Paste / AutoFill menu and its shadow with four pixels of padding.
  {
    left: 37,
    top: 363,
    input: { create: { width: 507, height: 174, channels: 4, background: '#000000' } },
  },
  {
    left: 450,
    top: 1315,
    input: { create: { width: 308, height: 150, channels: 4, background: '#000000' } },
  },
  dropdownScrollbarMask,
  {
    left: 0,
    top: 1458,
    input: { create: { width: 1206, height: 312, channels: 4, background: '#000000' } },
  },
];

const keyboardPredictionRowMasks: readonly RectMask[] = [
  {
    left: 0,
    top: 1638,
    input: { create: { width: 1206, height: 146, channels: 4, background: '#000000' } },
  },
];

const listKeyboardMasks = [...searchKeyboardMasks, ...keyboardPredictionRowMasks];

interface FieldBounds {
  height: number;
  width: number;
  x: number;
  y: number;
}

interface SearchLayout {
  backdropCoversViewport: boolean;
  backdropTop: number;
  field: FieldBounds;
  inputHasFocus: boolean;
  inputIsVisible: boolean;
  resultsFit: boolean;
  scale: number;
  selection: number | null;
  value: string;
  viewportHeight: number;
  viewportOffset: number;
}

async function tapButton(page: Page, screen: Screen, name: string): Promise<void> {
  const button = page.getByRole('button', { name, exact: true });

  await button.waitFor({ state: 'visible' });

  const bounds = await button.boundingBox();

  if (!bounds) {
    throw new Error(`The ${name} button has no tap target.`);
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

async function observePlaygroundLayout(page: Page): Promise<() => Promise<number>> {
  await page.evaluate(() => {
    const toolbar = document.querySelector<HTMLElement>(
      '[aria-label="Playground toolbar"]',
    );

    const surface = document.querySelector('[data-playground-surface]');
    const viewport = window.visualViewport;

    if (!toolbar || !surface || !viewport) {
      throw new Error('Playground layout is missing.');
    }

    const top = toolbar.getBoundingClientRect().top - viewport.offsetTop;
    const height = surface.getBoundingClientRect().height;
    const deadline = window.performance.now() + 90_000;
    let maximum = 0;
    let frame = 0;

    const sample = (): void => {
      maximum = Math.max(
        maximum,
        Math.abs(toolbar.getBoundingClientRect().top - viewport.offsetTop - top),
        Math.abs(surface.getBoundingClientRect().height - height),
      );
      if (window.performance.now() < deadline) {
        frame = window.requestAnimationFrame(sample);
      }
    };

    window.addEventListener('measure-search-layout', () => {
      window.cancelAnimationFrame(frame);
      toolbar.dataset['searchLayoutShift'] = String(maximum);
    }, { once: true });
    sample();
  });

  return () => page.evaluate(() => {
    window.dispatchEvent(new Event('measure-search-layout'));

    return Number(document.querySelector<HTMLElement>('[aria-label="Playground toolbar"]')
      ?.dataset['searchLayoutShift'] ?? Infinity);
  });
}

function readSearchLayout(page: Page): Promise<SearchLayout> {
  return page.evaluate((label) => {
    const dialog = document.querySelector(`[aria-label="${label}"]`);
    const field = dialog?.querySelector('input');
    const backdrop = dialog?.parentElement?.querySelector('.MuiBackdrop-root');
    const list = dialog?.querySelector('[role="listbox"]');
    const viewport = window.visualViewport;

    if (!field || !backdrop || !viewport) {
      throw new Error('Search overlay is missing.');
    }

    const visibleBottom = viewport.offsetTop + viewport.height;
    const fieldRect = field.getBoundingClientRect();
    const backdropRect = backdrop.getBoundingClientRect();

    return {
      backdropTop: backdropRect.top - viewport.offsetTop,
      backdropCoversViewport: backdropRect.bottom >= visibleBottom,
      field: {
        height: fieldRect.height,
        width: fieldRect.width,
        x: fieldRect.x,
        y: fieldRect.y - viewport.offsetTop,
      },
      inputHasFocus: document.activeElement === field,
      inputIsVisible: fieldRect.top >= viewport.offsetTop
        && fieldRect.bottom < visibleBottom,
      selection: field.selectionStart,
      value: field.value,
      resultsFit: !!list && list.getBoundingClientRect().bottom + 2 < visibleBottom,
      scale: viewport.scale,
      viewportHeight: viewport.height,
      viewportOffset: viewport.offsetTop,
    };
  }, searchDialog);
}

async function readNativeSearchFrame(
  page: Page,
  frame: Awaited<ReturnType<typeof captureSafariFrame>>,
  field: FieldBounds,
): Promise<{ isCaretInsideField: boolean; statusBarSeam: number }> {
  return page.evaluate(async ({ screenshot, viewport, input }) => {
    const image = new Image();

    image.src = `data:image/png;base64,${screenshot}`;
    await image.decode();

    const scale = image.naturalWidth / viewport.width;
    const canvas = document.createElement('canvas');

    const fieldLeft = Math.round(input.x * scale);
    const fieldWidth = Math.round(input.width * scale);
    const fieldCenter = (viewport.top + input.y + input.height / 2) * scale;

    canvas.width = image.naturalWidth;
    canvas.height = Math.ceil(fieldCenter + input.height / 2 * scale);

    const paint = canvas.getContext('2d');

    if (!paint) {
      throw new Error('Cannot read the native Safari screenshot.');
    }

    paint.drawImage(image, 0, 0);

    const row = (y: number): Uint8ClampedArray => (
      paint.getImageData(fieldLeft, Math.round(y), fieldWidth, 1).data
    );
    const upper = row(fieldCenter - 5 * scale);
    const lower = row(fieldCenter + 5 * scale);

    const isBlue = (pixels: Uint8ClampedArray, offset: number): boolean => (
      pixels[offset + 2] >= 190
      && pixels[offset + 2] - pixels[offset] > 55
      && pixels[offset + 1] - pixels[offset] > 35
    );

    // A native insertion caret is a blue line crossing both rows in one column.
    let isCaretInsideField = false;

    for (let offset = 0; offset < upper.length; offset += 4) {
      if (isBlue(upper, offset) && isBlue(lower, offset)) {
        isCaretInsideField = true;
        break;
      }
    }

    // Sample the gutters so the search card itself does not affect the seam.
    const differences = [0.02, 0.98].map((fraction) => {
      const x = Math.round(canvas.width * fraction);
      const above = paint.getImageData(
        x, Math.round((viewport.top - 6) * scale), 1, 1,
      ).data;

      const below = paint.getImageData(
        x, Math.round((viewport.top + 6) * scale), 1, 1,
      ).data;

      return Math.max(...[0, 1, 2].map((channel) => (
        Math.abs(above[channel] - below[channel])
      )));
    });

    return { isCaretInsideField, statusBarSeam: Math.max(...differences) };
  }, {
    screenshot: encodeSafariFrame(frame),
    viewport: frame.bounds,
    input: field,
  });
}

async function tapSearchResult(
  page: Page, screen: Screen, nativeTop: number,
): Promise<void> {
  const result = page.getByRole('option', {
    name: /^(?:TypeScript )?_common\/error-response\.ts$/,
  });

  await result.waitFor({ state: 'visible' });

  const bounds = await result.boundingBox();
  const { viewportOffset } = await readSearchLayout(page);

  if (!bounds) {
    throw new Error('The matching file has no tap target.');
  }

  await screen.tap(
    Math.round(bounds.x + bounds.width / 2),
    Math.round(nativeTop + bounds.y + bounds.height / 2 - viewportOffset),
  );
}

for (const view of ['List', 'Graph'] as const) {
  const keyboardMasks = view === 'List' ? listKeyboardMasks : searchKeyboardMasks;
  const typedMasks = view === 'List'
    ? [...keyboardPredictionRowMasks, dropdownScrollbarMask]
    : keyboardPredictionRowMasks;

  test(`Safari keeps Playground search steady with the keyboard open in ${view}`, async ({
    device, request, screen,
  }) => {
    const page = await openReturningSafariLanding(device, request, 'light');

    await tapHeroPlayground(page, screen);
    await page.getByRole('group', { name: 'Playground panel', exact: true })
      .waitFor({ state: 'visible', timeout: 45_000 });
    await tapButton(page, screen, view);
    await expect.poll(() => page.evaluate((name) => {
      const button = document.querySelector(`button[aria-label="${name}"]`);

      return button?.getAttribute('aria-pressed');
    }, view)).toBe('true');

    const initialScroll = await page.evaluate(() => window.scrollY);
    const before = await captureSafariFrame(page, screen);

    playwrightExpect(
      await withScreenShotMasks(before.body, screen, page),
    ).toMatchSnapshot(
      `${view.toLowerCase()}-before-search.png`,
    );

    const measureShift = await observePlaygroundLayout(page);
    const dialog = page.getByRole('dialog', { name: searchDialog });

    const input = dialog.getByRole('combobox');
    const placeholder = 'Search files, directories…';

    await tapButton(page, screen, searchName);
    await input.waitFor({ state: 'visible' });
    await focusSafariSearchInput(page, screen, placeholder);

    if (await input.getAttribute('aria-expanded') === 'false') {
      await device.driver.pressKeys(['down']);
    }

    await dialog.getByRole('option').first().waitFor({ state: 'visible' });
    await expect.poll(() => readSearchLayout(page)).toMatchObject({
      inputHasFocus: true,
      inputIsVisible: true,
      resultsFit: true,
    });
    await waitForFullSafariKeyboard(page, screen);

    const focused = await readSearchLayout(page);
    const keyboardScreenshot = await captureSettledKeyboard(screen);

    playwrightExpect(
      await withScreenShotMasks(keyboardScreenshot, screen, page, keyboardMasks, 3),
    ).toMatchSnapshot(`${view.toLowerCase()}-search-with-keyboard.png`);

    await typeSafariSearchQuery(screen, 'error');
    await expect.poll(() => readSearchLayout(page)).toMatchObject({
      resultsFit: true,
      value: 'error',
    });
    await typeSafariSearchQuery(screen, '-response');
    await expect.poll(() => readSearchLayout(page)).toMatchObject({
      inputHasFocus: true,
      inputIsVisible: true,
      resultsFit: true,
      selection: 'error-response'.length,
      value: 'error-response',
    });

    const typed = await readSearchLayout(page);

    const typedFrame = { ...before, body: await screen.screenshot() };
    let statusBarSeam = Infinity;

    await expect.poll(async () => {
      const painted = await readNativeSearchFrame(page, typedFrame, typed.field);

      statusBarSeam = painted.statusBarSeam;
      if (!painted.isCaretInsideField) {
        typedFrame.body = await screen.screenshot();
      }

      return painted.isCaretInsideField;
    }, {
      message: 'Safari paints the insertion caret inside the search field',
    }).toBe(true);
    playwrightExpect(
      await withScreenShotMasks(typedFrame.body, screen, page, typedMasks),
    ).toMatchSnapshot(
      `${view.toLowerCase()}-typed-query-and-results.png`,
    );
    expect(typed.scale).toBe(1);
    expect(typed.viewportHeight).toBeLessThan(before.bounds.height - 100);
    expect(typed.field.y).toBeCloseTo(focused.field.y, 0);

    await tapSearchResult(page, screen, before.bounds.top);
    await dialog.waitFor({ state: 'hidden' });
    await expect.poll(() => screen.keyboard.isVisible()).toBe(false);
    await expect.poll(() => page.evaluate(() => window.scrollY))
      .toBeCloseTo(initialScroll, 0);

    const shift = await measureShift();

    await tapButton(page, screen, 'TypeScript');
    await page.getByRole('region', { name: `Generated code editor for ${filePath}` })
      .waitFor({ state: 'visible' });

    await waitForMonacoEditor(page);

    playwrightExpect(
      await withScreenShotMasks(
        await screen.screenshot(), screen, page, { monacoScrollbars: true },
      ),
    ).toMatchSnapshot(`${view.toLowerCase()}-matched-file.png`);

    // The simulator shares Playground preferences with the other Safari tests.
    await tapButton(page, screen, 'Navigate');
    await tapButton(page, screen, 'List');

    expect(shift, 'The Playground stays stationary behind search')
      .toBeLessThanOrEqual(1);
    expect(statusBarSeam, 'The backdrop meets Safari’s status bar without a blank strip')
      .toBeLessThanOrEqual(24);
    expect(typed.backdropCoversViewport).toBe(true);
    expect(typed.backdropTop, 'The backdrop extends above the visible viewport')
      .toBeLessThanOrEqual(-32);
  });
}
