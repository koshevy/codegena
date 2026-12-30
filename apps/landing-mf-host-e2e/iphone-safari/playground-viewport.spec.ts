import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding, tapSafariPoint } from './landing-safari';
import {
  tapHeroPlayground,
  tapSafariControl,
  waitForFullSafariKeyboard,
} from './safari-native-surface';
import { waitForMonacoEditor, withScreenShotMasks } from './with-screenshot-masks';

const openMenu = 'Open navigation menu';
const closeMenu = 'Close navigation menu';
const detailsTree = 'Generated files';

async function tapButton(page: Page, screen: Screen, name: string): Promise<void> {
  const button = page.getByRole('button', { name, exact: true });

  await button.waitFor({ state: 'visible' });

  const bounds = await button.boundingBox();

  if (!bounds) {
    throw new Error(`The ${name} button is missing its tap target.`);
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

async function openPlayground(page: Page, screen: Screen): Promise<void> {
  await tapHeroPlayground(page, screen);
  await page.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible', timeout: 45_000 });
}

async function openFileTree(page: Page, screen: Screen): Promise<void> {
  await openPlayground(page, screen);
  await tapButton(page, screen, 'Navigate');
  await tapButton(page, screen, 'List');
  await page.getByRole('tree', { name: detailsTree, exact: true })
    .waitFor({ state: 'visible' });
}

interface PlaygroundPosition {
  artworkBottom: number;
  pageScroll: number;
  scale: number;
  toolbarTop: number;
  viewportHeight: number;
  viewportOffset: number;
  viewportWidth: number;
}

function readPosition(page: Page): Promise<PlaygroundPosition> {
  return page.evaluate(() => {
    const toolbar = document.querySelector('[aria-label="Playground toolbar"]');
    const wordmark = document.querySelector('[data-playground-status-artwork] svg');
    const viewport = window.visualViewport;

    if (!toolbar || !wordmark || !viewport) {
      throw new Error('The Playground toolbar, wordmark, or viewport is missing.');
    }

    return {
      artworkBottom: wordmark.getBoundingClientRect().bottom,
      pageScroll: window.scrollY,
      scale: viewport.scale,
      toolbarTop: toolbar.getBoundingClientRect().top,
      viewportHeight: viewport.height,
      viewportOffset: viewport.offsetTop,
      viewportWidth: viewport.width,
    };
  });
}

async function observePlaygroundMotion(
  page: Page,
  mode: 'layout' | 'visual-header' = 'layout',
): Promise<() => Promise<number>> {
  await page.evaluate((measurementMode) => {
    const toolbar = document.querySelector<HTMLElement>(
      '[aria-label="Playground toolbar"]',
    );
    const wordmark = document.querySelector('[data-playground-status-artwork] svg');

    if (!toolbar || !wordmark) {
      throw new Error('Playground chrome is missing.');
    }

    const read = (): readonly number[] => {
      const viewportTop = window.visualViewport?.offsetTop ?? 0;
      const toolbarTop = toolbar.getBoundingClientRect().top;
      const wordmarkBottom = wordmark.getBoundingClientRect().bottom;

      return measurementMode === 'visual-header'
        ? [toolbarTop - viewportTop, wordmarkBottom - viewportTop]
        : [toolbarTop, wordmarkBottom, viewportTop, window.scrollY];
    };
    const initial = read();
    let maximum = 0;
    let frame = 0;

    function measure(): void {
      const current = read();

      maximum = Math.max(maximum, ...current.map((position, index) => (
        Math.abs(position - initial[index])
      )));
    }

    function sample(): void {
      measure();
      frame = window.requestAnimationFrame(sample);
    }

    const stop = (): void => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      window.removeEventListener('measure-playground-motion', stop);
      measure();
      toolbar.dataset['maximumShift'] = String(maximum);
    };

    const timeout = window.setTimeout(() => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('measure-playground-motion', stop);
    }, 90_000);

    window.addEventListener('measure-playground-motion', stop, { once: true });
    sample();
  }, mode);

  return () => page.evaluate(() => {
    const toolbar = document.querySelector<HTMLElement>(
      '[aria-label="Playground toolbar"]',
    );

    window.dispatchEvent(new Event('measure-playground-motion'));

    return Number(toolbar?.dataset['maximumShift'] ?? Infinity);
  });
}

function readEditorLine(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const editor = document.querySelector('.Playground__source .monaco-editor');
    const number = editor?.querySelector('.active-line-number');
    const top = number?.getBoundingClientRect().top;
    const line = [...editor?.querySelectorAll('.view-line') ?? []]
      .find((item) => Math.abs(item.getBoundingClientRect().top - (top ?? Infinity)) < 1);

    return line?.textContent?.replaceAll(' ', ' ') ?? null;
  });
}

function expectAnchored(before: PlaygroundPosition, after: PlaygroundPosition): void {
  expect(Math.abs(after.toolbarTop - before.toolbarTop)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.artworkBottom - before.artworkBottom)).toBeLessThanOrEqual(1);
  expect(after.artworkBottom).toBeLessThan(0);
  expect(after.pageScroll).toBeCloseTo(before.pageScroll, 0);
  expect(after.viewportOffset).toBeCloseTo(0, 0);
  expect(after.scale).toBe(before.scale);
  expect(after.viewportWidth).toBe(before.viewportWidth);
}

async function expandFileTreeLevel(
  page: Page,
  screen: Screen,
  level: number,
): Promise<number> {
  const tree = page.getByRole('tree', { name: detailsTree, exact: true });
  let expanded = 0;

  for (;;) {
    const label = await page.evaluate((depth) => {
      const files = document.querySelector('[role="tree"][aria-label="Generated files"]');
      const scroller = files?.closest<HTMLElement>('.GeneratedFilesList__root');

      if (!files || !scroller) {
        throw new Error('The Playground file list is missing.');
      }

      const collapsed = files.querySelectorAll(
        '[role="treeitem"][aria-expanded="false"]',
      );

      for (const item of collapsed) {
        const parent = item.parentElement?.closest('[role="treeitem"]');
        const hasGrandparent = parent?.parentElement?.closest('[role="treeitem"]');
        const isAtLevel = depth === 1 ? !parent : parent && !hasGrandparent;
        const control = item.querySelector('button[aria-label^="Expand "]');

        if (!isAtLevel || !control) {
          continue;
        }

        // Bring the next control into the file list's visible area for a native tap.
        const listTop = scroller.getBoundingClientRect().top;
        const top = control.getBoundingClientRect().top;

        if (top < listTop || top > window.innerHeight - 100) {
          scroller.scrollTop += top - listTop - 48;
        }

        return control.getAttribute('aria-label');
      }

      return null;
    }, level);

    if (!label) {
      return expanded;
    }

    await tapButton(page, screen, label);
    await tree.getByRole('button', {
      name: label.replace(/^Expand /, 'Collapse '), exact: true,
    }).waitFor({ state: 'visible' });
    expanded += 1;
  }
}

test('Safari keeps the Playground frame anchored as the document scrolls', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');
  const graphButton = page
    .getByRole('group', { name: 'Generated output view', exact: true })
    .getByRole('button', { name: 'Graph', exact: true });

  await openPlayground(page, screen);
  await graphButton.waitFor({ state: 'visible' });

  if (await graphButton.getAttribute('aria-pressed') !== 'true') {
    await tapSafariControl(page, screen, graphButton);
  }

  await expect.poll(() => graphButton.getAttribute('aria-pressed')).toBe('true');

  const positions = await page.evaluate(() => {
    const surface = document.querySelector('[data-playground-surface]');
    const toolbar = surface?.querySelector('[aria-label="Playground toolbar"]');
    const scroller = document.scrollingElement;

    if (!surface || !toolbar || !scroller) {
      throw new Error('The Playground frame or its document is missing.');
    }

    const read = (): {
      scroll: number;
      surfaceTop: number;
      toolbarTop: number;
      visualOffset: number;
    } => ({
      scroll: window.scrollY,
      surfaceTop: surface.getBoundingClientRect().top,
      toolbarTop: toolbar.getBoundingClientRect().top,
      visualOffset: window.visualViewport?.offsetTop ?? 0,
    });
    const ready = read();
    const lastDocumentOffset = scroller.scrollHeight - scroller.clientHeight;

    try {
      window.scrollTo({ top: 0, behavior: 'instant' });

      const atTop = read();

      window.scrollTo({ top: lastDocumentOffset, behavior: 'instant' });

      return { ready, atTop, atBottom: read() };
    }
    finally {
      window.scrollTo({ top: ready.scroll, behavior: 'instant' });
    }
  });

  await info.attach('Playground frame at different document scroll positions', {
    body: JSON.stringify(positions), contentType: 'application/json',
  });
  expect(positions.atTop.scroll).toBeLessThan(positions.ready.scroll);
  expect(positions.atBottom.scroll).toBeGreaterThan(positions.ready.scroll);

  for (const { surfaceTop, toolbarTop, visualOffset } of Object.values(positions)) {
    expect(visualOffset).toBeCloseTo(0, 0);
    expect(surfaceTop).toBeCloseTo(0, 0);
    expect(toolbarTop).toBeCloseTo(0, 0);
  }
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'anchored-playground-after-scroll.png',
  );
});

test('Safari opens Playground navigation from the right edge without shifting', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openFileTree(page, screen);

  const before = await readPosition(page);
  const measureMotion = await observePlaygroundMotion(page);

  await screen.swipe('left', {
    distance: Math.round(before.viewportWidth * 0.72),
    duration: 520,
    startX: Math.round(before.viewportWidth - 8),
    startY: 380,
  });

  const drawer = page.getByRole('region', { name: 'Navigation overlay', exact: true });

  await drawer.getByRole('link', { name: 'Return to landing', exact: true })
    .waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => {
    const paper = document.querySelector('[data-playground-menu-open] .MuiDrawer-paper');
    const left = paper?.getBoundingClientRect().left;

    return left !== undefined && Math.abs(left) <= 1;
  })).toBe(true);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'playground-after-right-edge-swipe.png',
  );
  expectAnchored(before, await readPosition(page));
  await screen.getByRole('button', { name: closeMenu }).tap();
  await drawer.waitFor({ state: 'hidden' });
  expectAnchored(before, await readPosition(page));
  expect(await measureMotion()).toBeLessThanOrEqual(1);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'playground-after-closing-navigation.png',
  );
});

test('Safari keeps the Playground header visible when the JSON keyboard opens', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openPlayground(page, screen);
  await tapButton(page, screen, 'JSON Schema');
  await page.getByRole('textbox', { name: 'Source schema code editor' })
    .waitFor({ state: 'attached' });

  const before = await readPosition(page);
  const measureMotion = await observePlaygroundMotion(page, 'visual-header');
  const readHeight = async (): Promise<number> => {
    const { viewportHeight } = await readPosition(page);

    return viewportHeight;
  };

  await tapSafariPoint(page, screen, { x: 200, y: before.viewportHeight - 94 });
  await expect.poll(() => screen.keyboard.isVisible()).toBe(true);
  await expect.poll(() => page.evaluate(() => (
    !!document.activeElement?.closest('.Playground__source')
  ))).toBe(true);
  expectAnchored(before, await readPosition(page));

  const originalLine = await readEditorLine(page);

  expect(originalLine).not.toBeNull();

  // Typing also reveals the full keyboard when Simulator initially shows its controls.
  await device.driver.typeText(' ');
  await expect.poll(readHeight).toBeLessThan(before.viewportHeight - 100);
  await device.driver.typeText('q');
  await expect.poll(async () => {
    const line = await readEditorLine(page);

    return line?.length;
  }).toBe((originalLine?.length ?? 0) + 2);
  await expect.poll(() => page.evaluate(() => {
    const editor = document.querySelector('.Playground__source .monaco-editor');
    const { bottom, height } = editor?.getBoundingClientRect() ?? {};
    const viewportHeight = window.visualViewport?.height;

    return bottom !== undefined && height !== undefined && viewportHeight !== undefined
      && bottom <= viewportHeight + 1 && height > viewportHeight / 2;
  })).toBe(true);

  await waitForFullSafariKeyboard(page, screen);
  await new Promise<void>((resolve) => setTimeout(resolve, 2_000));

  const focused = await readPosition(page);

  await info.attach('JSON editor viewport measurements', {
    body: JSON.stringify({ before, focused }), contentType: 'application/json',
  });

  await waitForMonacoEditor(page);

  playwrightExpect(
    await withScreenShotMasks(
      await screen.screenshot(), screen, page, { monacoScrollbars: true },
    ),
  ).toMatchSnapshot(
    'json-editor-with-native-keyboard.png',
  );
  expectAnchored(before, focused);

  await screen.getByRole('button', { name: /^(done|hide keyboard)$/i }).tap();
  await expect.poll(() => screen.keyboard.isVisible()).toBe(false);
  await expect.poll(readHeight).toBeCloseTo(before.viewportHeight, 0);
  expectAnchored(before, await readPosition(page));
  expect(await measureMotion()).toBeLessThanOrEqual(1);
  playwrightExpect(
    await withScreenShotMasks(
      await screen.screenshot(), screen, page, { monacoScrollbars: true },
    ),
  ).toMatchSnapshot(
    'json-editor-after-dismissing-keyboard.png',
  );

  await tapButton(page, screen, 'Navigate');
  await tapButton(page, screen, 'List');
  await page.getByRole('tree', { name: detailsTree, exact: true })
    .waitFor({ state: 'visible' });
});

test('Safari keeps Playground fixed while expanding two levels of the file tree', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openFileTree(page, screen);

  const before = await readPosition(page);
  const topLevelCount = await expandFileTreeLevel(page, screen, 1);
  const secondLevelCount = await expandFileTreeLevel(page, screen, 2);
  const expanded = await readPosition(page);

  expect(topLevelCount).toBeGreaterThanOrEqual(8);
  expect(secondLevelCount).toBe(24);
  await info.attach('File tree viewport measurements', {
    body: JSON.stringify({ before, expanded, topLevelCount, secondLevelCount }),
    contentType: 'application/json',
  });

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'expanded-file-tree.png',
  );
  await screen.getByRole('button', { name: openMenu }).tap();

  const drawer = page.getByRole('region', { name: 'Navigation overlay', exact: true });

  await drawer.getByRole('link', { name: 'Return to landing', exact: true })
    .waitFor({ state: 'visible' });

  await page.locator(
    '[data-playground-menu-open] .MuiDrawer-paper[data-transition-state="entered"]',
  ).waitFor({ state: 'visible' });

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'navigation-over-file-tree.png',
  );
  expectAnchored(before, expanded);
  expectAnchored(before, await readPosition(page));
});
