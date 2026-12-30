import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import assert from 'node:assert/strict';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding, tapSafariPoint } from './landing-safari';
import {
  captureSettledKeyboard,
  tapHeroPlayground,
  waitForFullSafariKeyboard,
} from './safari-native-surface';
import {
  type RectMask,
  waitForMonacoEditor,
  withScreenShotMasks,
} from './with-screenshot-masks';

const jsonEditorKeyboardMasks: readonly RectMask[] = [
  {
    left: 42,
    top: 1584,
    input: { create: { width: 1122, height: 188, channels: 4, background: '#000000' } },
  },
];

async function tapButton(page: Page, screen: Screen, name: string): Promise<void> {
  const button = page.getByRole('button', { name, exact: true });

  await button.waitFor({ state: 'visible' });

  const bounds = await button.boundingBox();

  if (!bounds) {
    throw new Error(`The button ${name} has no tap target.`);
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

async function openHeroPlayground(page: Page, screen: Screen): Promise<void> {
  await tapHeroPlayground(page, screen);
  await page.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible' });
}

test('Safari retains the initial scale when the JSON editor receives focus', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openHeroPlayground(page, screen);
  await tapButton(page, screen, 'JSON Schema');
  await page.getByRole('textbox', { name: 'Source schema code editor' })
    .waitFor({ state: 'attached' });

  const before = await page.evaluate(() => {
    const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const scales = viewport?.content.match(/(?:initial|maximum)-scale=([\d.]+)/g);

    return { directives: scales?.map((value) => value.split('=')[1]),
      scale: window.visualViewport?.scale };
  });

  expect(before.directives).toEqual(['1', '1']);
  await tapSafariPoint(page, screen, { x: 200, y: 205 });
  await expect.poll(() => page.evaluate(() => (
    !!document.activeElement?.closest('.Playground__source .monaco-editor')
  ))).toBe(true);
  await waitForFullSafariKeyboard(page, screen);

  await waitForMonacoEditor(page);

  const keyboardScreenshot = await captureSettledKeyboard(screen);

  expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(before.scale);
  playwrightExpect(
    await withScreenShotMasks(keyboardScreenshot, screen, page, {
      monacoScrollbars: true,
      rectMasks: jsonEditorKeyboardMasks,
    }),
  ).toMatchSnapshot(
    'json-editing-at-initial-scale.png',
  );
});

test('Safari keeps Playground controls stationary and usable through swipes', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await page.getByRole('region', { name: 'Welcome', exact: true })
    .getByRole('link', { name: 'Playground', exact: true }).click();
  await page.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible' });

  const opener = screen.getByRole('button', { name: 'Open navigation menu' });
  const menu = await opener.boundingBox();

  assert(menu, 'The Playground toolbar is missing.');

  await page.evaluate(() => {
    const toolbar = document.querySelector<HTMLElement>(
      '[aria-label="Playground toolbar"]',
    );

    if (!toolbar) {
      throw new Error('The Playground toolbar is missing.');
    }

    const deadline = window.performance.now() + 10_000;
    const initialScroll = window.scrollY;
    let shift = 0;
    let frame = 0;

    function measure(element: HTMLElement): void {
      const viewportTop = window.visualViewport?.offsetTop ?? 0;
      const top = element.getBoundingClientRect().top - viewportTop;

      shift = Math.max(shift, Math.abs(top), Math.abs(window.scrollY - initialScroll));
      if (window.performance.now() < deadline) {
        frame = window.requestAnimationFrame(() => measure(element));
      }
    }

    window.addEventListener('safari-test-end-pan', () => {
      window.cancelAnimationFrame(frame);
      measure(toolbar);
      window.cancelAnimationFrame(frame);
      toolbar.dataset['gestureShift'] = String(shift);
    }, { once: true });
    measure(toolbar);
  });
  await screen.swipe('down', {
    distance: 195, duration: 540, startX: 188, startY: menu.y + 10,
  });
  await screen.swipe('down', {
    distance: 230, duration: 350, startX: 188, startY: menu.y + 24,
  });
  await screen.swipe('up', {
    distance: 465, duration: 270, startX: 215, startY: 688,
  });

  const maximumShift = await page.evaluate(async () => {
    await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));

    const toolbar = document.querySelector<HTMLElement>(
      '[aria-label="Playground toolbar"]',
    );

    window.dispatchEvent(new Event('safari-test-end-pan'));

    return Number(toolbar?.dataset['gestureShift'] ?? Infinity);
  });

  expect(maximumShift).toBeLessThanOrEqual(1);

  const afterPan = await opener.boundingBox();

  expect(Math.abs((afterPan?.y ?? Infinity) - menu.y)).toBeLessThanOrEqual(1);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'playground-after-pans.png',
  );

  await tapButton(page, screen, 'JSON Schema');
  await page.getByRole('textbox', { name: 'Source schema code editor' })
    .waitFor({ state: 'visible' });
  await tapButton(page, screen, 'TypeScript');
  await page.getByRole('region', { name: 'Generated file details' })
    .waitFor({ state: 'visible' });
  await tapButton(page, screen, 'Navigate');
  await tapButton(page, screen, 'List');
  await page.getByRole('tree', { name: 'Generated files' }).waitFor({ state: 'visible' });
  await tapButton(page, screen, 'Search in files and directories');

  const search = page.getByRole('combobox', { name: /^Search generated files,/ });

  await search.waitFor({ state: 'visible' });
  await search.fill('i');
  await page.getByText('Suggested', { exact: true }).waitFor({ state: 'visible' });

  const alignment = await page.evaluate(() => {
    const listbox = document.querySelector('[role="listbox"]');
    const label = listbox?.querySelector('.MuiAutocomplete-groupLabel');
    const icon = listbox?.querySelector('.SearchSuggestionsItem__icon');

    if (!label || !icon) {
      throw new Error('The search group or result is missing.');
    }

    const text = document.createRange();

    text.selectNodeContents(label);

    return Math.abs(
      text.getBoundingClientRect().left - icon.getBoundingClientRect().left,
    );
  });

  expect(alignment).toBeLessThanOrEqual(1);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'suggested-header-with-search-rows.png',
  );
});

const indexEditorLabel = 'Generated code editor for index.ts';
// Match the list position in the original screenshot after testing the native gestures.
const scrolledFileListScreenshotTop = 9432;

async function openAllFilesAtIndex(page: Page, screen: Screen): Promise<void> {
  await openHeroPlayground(page, screen);
  await tapButton(page, screen, 'TypeScript');
  await tapButton(page, screen, 'Show all');
  await tapButton(page, screen, 'Navigate');
  await tapButton(page, screen, 'List');
  await page.getByRole('tree', { name: 'Generated files' })
    .getByText('index.ts', { exact: true }).last().click();
  await tapButton(page, screen, 'TypeScript');
  await page.getByRole('region', { name: indexEditorLabel })
    .waitFor({ state: 'visible' });
}

async function findNativeScrollStart(page: Page, screen: Screen): Promise<number> {
  const button = { name: 'Open navigation menu' };
  const native = await screen.getByRole('button', button).boundingBox();
  const web = await page.getByRole('button', button).boundingBox();

  if (!native || !web) {
    throw new Error('Could not locate the Playground header.');
  }

  return native.y / (native.width / web.width) - web.y;
}

interface FilePositions {
  file: number;
  list: number;
}

function readPositions(page: Page): Promise<FilePositions> {
  return page.evaluate((name) => {
    const details = document.querySelector('.GeneratedFileDetails__root');
    const editor = details?.querySelector(`pre[aria-label="${name}"]`);

    return { file: editor?.scrollTop ?? -1, list: details?.scrollTop ?? -1 };
  }, indexEditorLabel);
}

test('Safari chains generated code scrolling into the file list', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openAllFilesAtIndex(page, screen);

  const editor = page.getByRole('region', { name: indexEditorLabel });
  const code = await editor.boundingBox();

  assert(code, 'The generated index.ts has no visible hit target.');

  const overflow = await page.evaluate((name) => {
    const pre = document.querySelector(`pre[aria-label="${name}"]`);

    return pre ? pre.scrollHeight - pre.clientHeight : 0;
  }, indexEditorLabel);

  expect(overflow).toBeGreaterThan(80);

  const nativeTop = await findNativeScrollStart(page, screen);
  const startY = Math.round(Math.max(code.y, 150) + Math.min(code.height / 2, 200)
    + nativeTop);
  const start = await readPositions(page);
  const fileScroll = async (): Promise<number> => {
    const value = await readPositions(page);

    return value.file;
  };
  const listScroll = async (): Promise<number> => {
    const value = await readPositions(page);

    return value.list;
  };

  await screen.swipe('up', { distance: 105, duration: 650, startX: 185, startY });
  await expect.poll(fileScroll).toBeGreaterThan(start.file);
  expect(await listScroll()).toBe(start.list);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'scrolling-generated-typescript.png',
  );

  // Position this file at EOF, then cross the boundary with a native gesture.
  await page.evaluate((name) => {
    const pre = document.querySelector(`pre[aria-label="${name}"]`);

    if (pre) {
      pre.scrollTop = pre.scrollHeight - pre.clientHeight;
    }
  }, indexEditorLabel);
  await screen.swipe('up', { distance: 110, duration: 540, startX: 185, startY });
  await expect.poll(listScroll).toBeGreaterThan(start.list);
});

test('Safari file details stay steady and highlighted between short swipes', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openAllFilesAtIndex(page, screen);
  await page.getByRole('region', { name: indexEditorLabel })
    .locator('[data-token="keyword"]').first().waitFor({ state: 'attached' });

  await page.evaluate((name) => {
    const details = document.querySelector<HTMLElement>('.GeneratedFileDetails__root');
    const selector = `pre[aria-label="${name}"]`;

    if (!details?.querySelector(selector)) {
      throw new Error('Could not find the highlighted index.ts.');
    }

    const observer = new MutationObserver(() => {
      const code = details.querySelector(selector);
      const bounds = code?.getBoundingClientRect();
      const view = details.getBoundingClientRect();
      const visible = bounds && bounds.bottom > view.top && bounds.top < view.bottom;

      if (visible && !code?.querySelector('[data-token="keyword"]')) {
        details.dataset['lostSyntaxHighlighting'] = 'true';
      }
    });

    observer.observe(details, {
      attributes: true,
      attributeFilter: ['data-token'],
      childList: true,
      subtree: true,
    });
    window.addEventListener(
      'safari-test-end-observation',
      () => observer.disconnect(),
      { once: true },
    );
  }, indexEditorLabel);

  for (let step = 0; step < 3; step += 1) {
    const before = await readPositions(page);

    // Start in the horizontal padding outside the code editor.
    await screen.swipe('up', { distance: 100, duration: 630, startX: 397, startY: 575 });
    await expect.poll(async () => {
      const current = await readPositions(page);

      return current.list;
    }).toBeGreaterThan(before.list);
    await expect.poll(() => page.evaluate(async (previous) => {
      const details = document.querySelector('.GeneratedFileDetails__root');
      const first = details?.scrollTop ?? -1;

      await new Promise<void>((resolve) => window.setTimeout(resolve, 220));

      const final = details?.scrollTop ?? -1;

      return final > previous && Math.abs(final - first) <= 1;
    }, before.list)).toBe(true);
  }

  const lostHighlight = await page.evaluate(() => {
    const details = document.querySelector<HTMLElement>('.GeneratedFileDetails__root');

    window.dispatchEvent(new Event('safari-test-end-observation'));

    return details?.dataset['lostSyntaxHighlighting'] === 'true';
  });

  expect(lostHighlight).toBe(false);
  await page.evaluate((scrollTop) => {
    const details = document.querySelector('.GeneratedFileDetails__root');

    if (!details) {
      throw new Error('The generated file list is missing.');
    }

    details.scrollTop = scrollTop;
  }, scrolledFileListScreenshotTop);
  await expect.poll(async () => {
    const { list } = await readPositions(page);

    return list;
  }).toBe(scrolledFileListScreenshotTop);
  await expect.poll(() => page.evaluate(() => {
    const details = document.querySelector<HTMLElement>('.GeneratedFileDetails__root');

    if (!details) {
      return false;
    }

    const view = details.getBoundingClientRect();
    const tokens = [...details.querySelectorAll('[data-token]')];

    return tokens.some((token) => {
      const bounds = token.getBoundingClientRect();

      return bounds.bottom > view.top && bounds.top < view.bottom
        && bounds.bottom > 0 && bounds.top < window.innerHeight;
    });
  })).toBe(true);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'scrolled-file-list-syntax-colors.png',
  );
});

test('Safari opens index.ts diagnostics in Generated file details', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openHeroPlayground(page, screen);
  await tapButton(page, screen, 'List');
  await tapButton(page, screen, 'Reveal warnings for index.ts');

  const typescript = page.getByRole('button', { name: 'TypeScript', exact: true });

  await expect.poll(() => typescript.getAttribute('aria-pressed')).toBe('true');

  const details = page.getByRole('region', { name: 'Generated file details' });

  await details.getByRole('article', { name: /^Warning:/ }).first()
    .waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => {
    const warning = document.querySelector('article[aria-label^="Warning:"]');
    const bounds = warning?.getBoundingClientRect();
    const viewport = window.visualViewport;

    return !!bounds && !!viewport
      && bounds.top > 55 && bounds.top < viewport.height * 0.8;
  })).toBe(true);

  const legacyAlert = page.getByRole('dialog', { name: 'Specification warning' });

  expect(await legacyAlert.count()).toBe(0);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'selected-file-warning.png',
  );
  await tapButton(page, screen, 'Navigate');

  const selected = page.getByRole('tree', { name: 'Generated files' })
    .locator('[data-node-id="index.ts"]');

  await expect.poll(() => selected.getAttribute('aria-checked')).toBe('true');
});
