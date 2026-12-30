import { expect } from '@mobilewright/test';
import type { Locator, Page, Screen } from 'mobilewright';
import sharp from 'sharp';

import { tapSafariPoint } from './landing-safari';

// Mobilewright does not expose individual software keys in Safari’s native tree.
// These are the key centers of the configured iPhone 17 English keyboard.
const letterKeys = new Map<string, readonly [number, number]>([
  ['e', [102, 619]],
  ['n', [280, 727]],
  ['o', [340, 619]],
  ['p', [379, 619]],
  ['r', [142, 619]],
  ['s', [82, 673]],
  ['t', [181, 619]],
  ['v', [200, 727]],
]);

export async function typeSafariSearchQuery(screen: Screen, text: string): Promise<void> {
  for (const character of text) {
    if (character === '-') {
      await screen.tap(28, 780);
      await screen.tap(23, 673);
      await screen.tap(28, 780);
      continue;
    }

    const lowercase = character.toLowerCase();
    const key = letterKeys.get(lowercase);

    if (!key) {
      throw new Error(`Missing position for Safari keyboard key ${character}.`);
    }

    if (character !== lowercase) {
      await screen.tap(28, 727);
    }

    await screen.tap(...key);
  }
}

export async function focusSafariSearchInput(
  page: Page,
  screen: Screen,
  placeholder: string,
): Promise<void> {
  const readKeyboardHeight = (): Promise<number> => page.evaluate(() => (
    window.innerHeight - (window.visualViewport?.height ?? window.innerHeight)
  ));

  if (await readKeyboardHeight() <= 100) {
    await screen.getByPlaceholder(placeholder).tap();
  }

  await expect.poll(() => screen.keyboard.isVisible()).toBe(true);

  const keyboardIntroduction = screen.getByText(/Speed up your typing by sliding/);

  if (await keyboardIntroduction.isVisible()) {
    await screen.getByRole('button', { name: /^Continue$/ }).tap();
  }

  await expect.poll(readKeyboardHeight, {
    message: 'The full Safari software keyboard is visible',
  }).toBeGreaterThan(100);
}

export async function waitForFullSafariKeyboard(
  page: Page,
  screen: Screen,
): Promise<void> {
  await expect.poll(() => screen.keyboard.isVisible()).toBe(true);

  await expect.poll(() => page.evaluate(async () => {
    const viewport = window.visualViewport;

    if (!viewport || window.innerHeight - viewport.height <= 100) {
      return false;
    }

    const { height, offsetTop } = viewport;

    await new Promise<void>((resolve) => requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    }));

    return viewport.height === height && viewport.offsetTop === offsetTop;
  }), {
    message: 'The full Safari software keyboard has settled',
  }).toBe(true);
}

function keyboardKeyPixels(screenshot: Buffer): Promise<Buffer> {
  return sharp(screenshot)
    .extract({ left: 24, top: 1812, width: 1158, height: 720 })
    .greyscale()
    .threshold(190)
    .raw()
    .toBuffer();
}

export async function captureSettledKeyboard(screen: Screen): Promise<Buffer> {
  let screenshot = await screen.screenshot();
  let keys = await keyboardKeyPixels(screenshot);

  await expect.poll(async () => {
    screenshot = await screen.screenshot();

    const nextKeys = await keyboardKeyPixels(screenshot);
    const isStable = nextKeys.equals(keys);

    keys = nextKeys;

    return isStable;
  }, { message: 'Safari finishes drawing the native keyboard' }).toBe(true);

  return screenshot;
}

export async function tapHeroPlayground(page: Page, screen: Screen): Promise<void> {
  const link = page.getByRole('region', { name: 'Welcome', exact: true })
    .getByRole('link', { name: 'Playground', exact: true });

  await tapSafariControl(page, screen, link);
}

export async function tapSafariControl(
  page: Page,
  screen: Screen,
  control: ReturnType<Page['getByRole']>,
): Promise<void> {
  await control.waitFor({ state: 'visible' });

  const bounds = await control.boundingBox();

  if (!bounds) {
    throw new Error('The control has no visible hit target.');
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

interface SafariControlAnchor {
  native: Locator;
  web: ReturnType<Page['getByRole']>;
}

interface SafariFrame {
  body: Buffer;
  bounds: { height: number; top: number; width: number };
}

export async function captureSafariFrame(
  page: Page,
  screen: Screen,
  anchor: string | SafariControlAnchor = 'Open navigation menu',
): Promise<SafariFrame> {
  const control = typeof anchor === 'string'
    ? {
        native: screen.getByRole('button', { name: anchor }),
        web: page.getByRole('button', { name: anchor }),
      }
    : anchor;
  const web = await control.web.boundingBox();
  const native = await control.native.boundingBox();

  const viewport = await page.evaluate(() => ({
    height: window.visualViewport?.height ?? window.innerHeight,
    width: window.visualViewport?.width ?? window.innerWidth,
  }));

  if (!web || !native) {
    throw new Error('Cannot align Safari web and native bounds.');
  }

  const top = native.y / (native.width / web.width) - web.y;

  return { body: await screen.screenshot(), bounds: { ...viewport, top } };
}

export function encodeSafariFrame({ body }: SafariFrame): string {
  // The simulator runner may use Node versions without Uint8Array.toBase64().
  // eslint-disable-next-line unicorn/prefer-uint8array-base64
  return body.toString('base64');
}

interface SafariChrome {
  bottomPreviewPixels: number;
  bottomSeam: number;
  topContrast: number;
  topSeam: number;
  wordmark: readonly number[];
}

export async function sampleSafariChrome(
  page: Page,
  frame: SafariFrame,
  shouldSampleWordmark = false,
): Promise<SafariChrome> {
  const image = encodeSafariFrame(frame);

  return page.evaluate(async ({ encoded, bounds, sampleWordmark }) => {
    // The test project targets ES2024.
    // eslint-disable-next-line unicorn/prefer-uint8array-base64
    const bytes = Uint8Array.from(window.atob(encoded), (byte) => byte.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    const paint = canvas.getContext('2d');

    if (!paint) {
      throw new Error('Cannot sample native Safari pixels.');
    }

    const width = bitmap.width;
    const scale = width / bounds.width;
    const top = Math.round(bounds.top * scale);
    const bottom = Math.round((bounds.top + bounds.height) * scale);

    canvas.width = width;
    canvas.height = bitmap.height;
    paint.drawImage(bitmap, 0, 0);
    bitmap.close();

    const color = (x: number, y: number): Uint8ClampedArray => (
      paint.getImageData(Math.round(width * x), y, 1, 1).data
    );

    const difference = (first: Uint8ClampedArray, second: Uint8ClampedArray): number => (
      Math.max(...[0, 1, 2].map((channel) => Math.abs(first[channel] - second[channel])))
    );

    // The edge samples stay outside section labels that can scroll to the top.
    const columns = [0.035, 0.5, 0.965];
    const topColors = columns.map((x) => color(x, top - 6));

    const wordmark = sampleWordmark
      ? [...paint.getImageData(
          Math.round(width * 0.30),
          Math.round(top * 0.56),
          Math.round(width * 0.40),
          Math.round(top * 0.40),
        ).data].filter((_value, index) => index % 20 === 1)
      : [];

    // Sample the preview beneath the viewport, to the left of the compact address pill.
    const previewTop = bottom + Math.round(4 * scale);
    const previewHeight = Math.min(Math.round(36 * scale), canvas.height - previewTop);
    const previewPixels = previewHeight > 0
      ? paint.getImageData(
        Math.round(width * 0.08),
        previewTop,
        Math.round(width * 0.26),
        previewHeight,
      ).data
      : [];

    return {
      wordmark,
      bottomPreviewPixels: previewPixels.filter((value, index) => (
        index % 4 === 1 && value >= 96
      )).length,
      bottomSeam: Math.max(...columns.map((x) => (
        difference(color(x, bottom - 6), color(x, bottom + 6))
      ))),
      topContrast: Math.max(...topColors.map((value) => difference(value, topColors[0]))),
      topSeam: Math.max(...columns.map((x, index) => (
        difference(color(x, top + 6), topColors[index])
      ))),
    };
  }, { encoded: image, bounds: frame.bounds, sampleWordmark: shouldSampleWordmark });
}

export function paintedPixelFraction(
  painted: readonly number[],
  reference: readonly number[],
): number {
  return painted.filter((value, index) => Math.abs(value - reference[index]) > 12)
    .length / painted.length;
}
