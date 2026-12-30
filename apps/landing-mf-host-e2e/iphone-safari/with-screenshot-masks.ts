import type { Page, Screen } from 'mobilewright';
import sharp, { type Create } from 'sharp';

import { findFocusedInput, measureFocusedCaret } from './read-focused-caret';

export interface RectMask {
  left: number;
  top: number;
  input: { create: Create };
}

export type ScreenshotMasks = readonly RectMask[] | {
  monacoScrollbars: true;
  rectMasks?: readonly RectMask[];
};

export async function waitForMonacoEditor(page: Page): Promise<void> {
  await page.locator('[aria-busy="false"] .monaco-editor .view-lines .view-line')
    .first().waitFor({ state: 'visible' });
  await new Promise<void>((resolve) => setTimeout(resolve, 1_000));
}

export function editorScrollbarMask(top: number, bottom = 2622): RectMask {
  return {
    left: 1183,
    top,
    input: {
      create: { width: 23, height: bottom - top, channels: 4, background: '#000000' },
    },
  };
}

export function createPlaygroundClickCueMask(
  { left, top, bottom }: { left: number; top: number; bottom: number },
): RectMask {
  // One rem at the iPhone 17 screenshot's 3x scale is 48 image pixels.
  const padding = 48;
  const paddedLeft = left - padding;

  return {
    left: paddedLeft,
    top: top - padding,
    input: {
      create: {
        width: 1206 - paddedLeft,
        height: bottom - top + 2 * padding,
        channels: 4,
        background: '#000000',
      },
    },
  };
}

type NativeNode = Awaited<ReturnType<Screen['viewTree']>>[number];
type Bounds = NativeNode['bounds'];

const statusBarClockMask: RectMask = {
  left: 150,
  top: 75,
  input: {
    create: {
      width: 150,
      height: 50,
      channels: 4,
      background: '#000000',
    },
  },
};

function navigationBarBounds(safari: NativeNode): Bounds | undefined {
  const navigation = safari.children.find(({ identifier }) => (
    identifier === 'CapsuleViewController'
  ));

  const controls = navigation?.children.filter(({ isVisible }) => isVisible);

  if (!controls?.length) {
    return undefined;
  }

  const bounds = controls.map((control) => control.bounds);
  const x = Math.min(...bounds.map((control) => control.x));
  const y = Math.min(...bounds.map((control) => control.y));

  return {
    x,
    y,
    width: Math.max(...bounds.map((control) => control.x + control.width)) - x,
    height: Math.max(...bounds.map((control) => control.y + control.height)) - y,
  };
}

function createMask(
  bounds: Bounds,
  image: Pick<Bounds, 'height' | 'width'>,
  scale: number,
  padding: number,
): RectMask | undefined {
  const left = Math.max(0, Math.floor(bounds.x * scale) - padding);
  const top = Math.max(0, Math.floor(bounds.y * scale) - padding);
  const right = Math.min(
    image.width,
    Math.ceil((bounds.x + bounds.width) * scale) + padding,
  );
  const bottom = Math.min(
    image.height,
    Math.ceil((bounds.y + bounds.height) * scale) + padding,
  );

  if (left >= right || top >= bottom) {
    return undefined;
  }

  return {
    left,
    top,
    input: {
      create: {
        width: right - left,
        height: bottom - top,
        channels: 4,
        background: '#000000',
      },
    },
  };
}

async function readCaretBounds(
  page: Page,
  safari: NativeNode,
): Promise<Bounds | undefined> {
  const documentNode = safari.children.find(({ identifier }) => (
    identifier?.startsWith('TabDocument?')
  ));

  const input = documentNode && findFocusedInput(documentNode);

  if (!input) {
    return undefined;
  }

  const caret = await page.evaluate(measureFocusedCaret);

  if (!caret || caret.inputWidth <= 0 || caret.height <= 0) {
    return undefined;
  }

  const scale = input.bounds.width / caret.inputWidth;

  return {
    x: input.bounds.x + caret.x * scale,
    y: input.bounds.y + caret.y * scale,
    width: caret.width * scale,
    height: caret.height * scale,
  };
}

async function readMonacoScrollbarBounds(page: Page, screen: Screen): Promise<Bounds[]> {
  const menu = { name: 'Open navigation menu', exact: true };
  const web = await page.getByRole('button', menu).boundingBox();
  const native = await screen.getByRole('button', menu).boundingBox();

  if (!web || !native || web.width <= 0 || native.width <= 0) {
    throw new Error('Cannot align Monaco scrollbar tracks with the Safari screenshot.');
  }

  const tracks = await page.evaluate(() => [...document.querySelectorAll(
    '.monaco-editor .editor-scrollable > .scrollbar',
  )].flatMap((track) => {
    const { x, y, width, height } = track.getBoundingClientRect();

    return width > 0 && height > 0 ? [{ x, y, width, height }] : [];
  }));

  if (!tracks.length) {
    throw new Error('No Monaco scrollbar tracks are available to mask.');
  }

  // Use the same control in both coordinate systems to account for Safari chrome.
  const scale = native.width / web.width;

  return tracks.map(({ x, y, width, height }) => ({
    x: native.x + (x - web.x) * scale,
    y: native.y + (y - web.y) * scale,
    width: width * scale,
    height: height * scale,
  }));
}

export async function withScreenShotMasks(
  screenshot: Buffer,
  screen: Screen,
  page: Page,
  screenshotMasks: ScreenshotMasks = [],
  caretPadding = 1,
): Promise<Buffer> {
  const image = sharp(screenshot);
  const size = await image.metadata();
  const windows = await screen.viewTree();

  const safari = windows.find(({ identifier }) => (
    identifier?.startsWith('SafariWindow?')
  ));

  const shouldMaskMonacoScrollbars = 'monacoScrollbars' in screenshotMasks;

  if (shouldMaskMonacoScrollbars && !safari) {
    throw new Error('Cannot mask Monaco scrollbar tracks without the Safari window.');
  }

  const masks = shouldMaskMonacoScrollbars
    ? [...(screenshotMasks.rectMasks ?? [])]
    : [...screenshotMasks];

  // Safari hides the status-bar clock in landscape.
  if (size.width < size.height) {
    masks.unshift(statusBarClockMask);
  }

  if (safari) {
    const scale = size.width / safari.bounds.width;
    const navbar = navigationBarBounds(safari);
    const caret = await readCaretBounds(page, safari);
    const navbarMask = navbar && createMask(navbar, size, scale, 2);
    const caretMask = caret && createMask(caret, size, scale, caretPadding);

    if (shouldMaskMonacoScrollbars) {
      const tracks = await readMonacoScrollbarBounds(page, screen);

      for (const track of tracks) {
        const mask = createMask(track, size, scale, 0);

        if (mask) {
          masks.push(mask);
        }
      }
    }

    if (navbarMask) {
      masks.push(navbarMask);
    }

    if (caretMask) {
      masks.push(caretMask);
    }
  }

  return masks.length ? image.composite(masks).png().toBuffer() : screenshot;
}
