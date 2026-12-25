import {
  resetStoredThemeMode,
  themeModeStorageKeys,
} from '@codegena/ui-theme/theme-mode';
import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import assert from 'node:assert/strict';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import {
  nativeSafariPoint,
  openReturningSafariLanding,
  scrollToFeatureProgress,
  tapSafariPoint,
} from './landing-safari';
import { measureDeclarationIcons } from './measure-declaration-icons';
import { observeFileScroll, readFileScrollMeasurements } from './observe-file-scroll';
import {
  captureSafariFrame,
  focusSafariSearchInput,
  paintedPixelFraction,
  sampleSafariChrome,
  tapHeroPlayground,
  typeSafariSearchQuery,
} from './safari-native-surface';

async function tapButton(
  page: Page,
  screen: Screen,
  name: string,
  scope: Pick<Page, 'getByRole'> = page,
): Promise<void> {
  const button = scope.getByRole('button', { name, exact: true });

  await button.waitFor({ state: 'visible' });

  const bounds = await button.boundingBox();

  if (!bounds) {
    throw new Error(`The ${name} button is outside the viewport.`);
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

async function waitForPlaygroundExample(page: Page, name: RegExp): Promise<void> {
  // While the requested example converts, the URL still points to the previous
  // example and its panel remains mounted behind the conversion screen.
  const demo = page.getByRole('dialog', { name });
  const panel = demo.getByRole('group', { name: 'Playground panel', exact: true });

  await demo.waitFor({ state: 'visible', timeout: 15_000 });
  await panel.waitFor({ state: 'visible', timeout: 55_000 });
}

async function openHeroPlayground(page: Page, screen: Screen): Promise<void> {
  await tapHeroPlayground(page, screen);
  await waitForPlaygroundExample(page, /^1Password small API set/);
}

test('one tap on Has warnings jumps to the first warning on iPhone Safari', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);

  await openHeroPlayground(page, screen);
  await tapButton(page, screen, 'TypeScript');
  await tapButton(page, screen, 'Show all');

  const shortcutName = 'Scroll to warnings in generated file details';

  await expect.poll(() => page.evaluate((label) => {
    const shortcut = document.querySelector(`button[aria-label="${label}"]`);
    const viewport = window.visualViewport;

    if (!shortcut || !viewport) {
      return false;
    }

    const { left, top, width, height } = shortcut.getBoundingClientRect();
    const centerY = top + height / 2;
    const center = document.elementFromPoint(left + width / 2, centerY);

    return height >= 44 && centerY < viewport.offsetTop + viewport.height - 16
      && shortcut.contains(center);
  }, shortcutName)).toBe(true);
  await tapButton(page, screen, shortcutName);

  await expect.poll(() => page.evaluate(() => {
    const card = document.querySelector(
      'article[aria-label="Warning: one-password.json:1526:21"]',
    );

    const panel = document.querySelector('[aria-label="Generated file details"]');
    const viewport = window.visualViewport;

    if (!card || !panel || !viewport) {
      return false;
    }

    const { top } = card.getBoundingClientRect();

    return top >= panel.getBoundingClientRect().top - 1
      && top < viewport.offsetTop + viewport.height * 0.8;
  }), { timeout: 1_500 }).toBe(true);

  await info.attach('Warnings after a single tap', {
    body: await screen.screenshot(), contentType: 'image/png',
  });
});

test('iPhone Safari shows and hides a warning source in one step', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);

  await openHeroPlayground(page, screen);
  await tapButton(page, screen, 'TypeScript');
  await tapButton(page, screen, 'Show all');
  await tapButton(page, screen, 'Scroll to warnings in generated file details');

  const location = 'one-password.json:1526:21';
  const warningName = `Warning: ${location}`;
  const warning = page.getByRole('article', { name: warningName, exact: true }).first();
  const source = warning.getByRole('button', {
    name: `Reveal ${location} in JSON editor`, exact: true,
  });

  await warning.getByRole('button', { name: 'Show source', exact: true })
    .waitFor({ state: 'visible' });
  await page.evaluate((name) => {
    const card = document.querySelector<HTMLElement>(`article[aria-label="${name}"]`);

    if (!card) {
      throw new Error('The warning card is missing.');
    }

    const heights: number[] = [];

    const observer = new ResizeObserver(() => {
      const height = Math.round(card.getBoundingClientRect().height);

      if (heights.at(-1) !== height) {
        heights.push(height);
      }

      document.documentElement.dataset['sourceHeights'] = heights.join(',');
    });

    observer.observe(card);
    window.addEventListener(
      'safari-test-end-warning-source',
      () => observer.disconnect(),
      { once: true },
    );
  }, warningName);

  const collapsedBounds = await warning.boundingBox();
  const collapsed = Math.round(collapsedBounds?.height ?? 0);

  const readHeights = (): Promise<string | undefined> => page.evaluate(() => (
    document.documentElement.dataset['sourceHeights']
  ));

  expect(collapsed).toBeGreaterThan(0);
  await expect.poll(readHeights).toBe(String(collapsed));
  await source.waitFor({ state: 'hidden' });
  await tapButton(page, screen, 'Show source', warning);
  await source.waitFor({ state: 'visible' });
  await info.attach('Warning source shown on iPhone Safari', {
    body: await screen.screenshot(), contentType: 'image/png',
  });

  const expandedBounds = await warning.boundingBox();
  const expanded = Math.round(expandedBounds?.height ?? 0);

  expect(expanded).toBeGreaterThan(collapsed);
  await tapButton(page, screen, 'Hide source', warning);
  await source.waitFor({ state: 'hidden' });
  await warning.getByRole('button', { name: 'Show source', exact: true })
    .waitFor({ state: 'visible' });
  await expect.poll(readHeights).toBe([collapsed, expanded, collapsed].join(','));
  await page.evaluate(() => {
    window.dispatchEvent(new Event('safari-test-end-warning-source'));
  });
});

async function openGitHubPlayground(page: Page, screen: Screen): Promise<void> {
  await openHeroPlayground(page, screen);
  await screen.getByRole('button', { name: /^Open navigation menu$/ }).tap();

  const name = /^Edge case for GitHub/;
  const example = page.getByRole('button', { name });

  await example.waitFor({ state: 'visible' });

  const bounds = await example.boundingBox();

  if (!bounds) {
    throw new Error('The GitHub example is missing its tap target.');
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  }, 'Close navigation menu');
  await waitForPlaygroundExample(page, name);

  const path = await page.evaluate(() => decodeURIComponent(window.location.pathname));

  expect(path).toContain('/specifications/github.json');
}

const fileScrollFixtures = [
  { name: '1Password', open: openHeroPlayground },
  { name: 'GitHub', open: openGitHubPlayground },
];

for (const fixture of fileScrollFixtures) {
  test(`Safari keeps TypeScript cards steady when scrolling ${fixture.name}`, async ({
    device, request, screen,
  }, info) => {
    const page = await openReturningSafariLanding(device, request);

    await fixture.open(page, screen);
    await tapButton(page, screen, 'TypeScript');
    await tapButton(page, screen, 'Show all');

    const details = page.getByRole('region', { name: 'Generated file details' });

    await details.getByRole('region', { name: /^Generated code editor for / }).first()
      .waitFor({ state: 'visible', timeout: 15_000 });
    await observeFileScroll(page);

    const swipes = [
      { direction: 'up', distance: 300, duration: 540, pause: 130 },
      { direction: 'up', distance: 360, duration: 400, pause: 430 },
      { direction: 'up', distance: 210, duration: 570, pause: 220 },
      { direction: 'up', distance: 430, duration: 340, pause: 510 },
      { direction: 'down', distance: 280, duration: 480, pause: 220 },
      { direction: 'down', distance: 210, duration: 620, pause: 590 },
      { direction: 'up', distance: 380, duration: 330, pause: 300 },
      { direction: 'down', distance: 390, duration: 370, pause: 290 },
    ] as const;

    for (const { direction, distance, duration, pause } of swipes) {
      // Use the list gutter so each swipe scrolls the list itself.
      await screen.swipe(direction, {
        distance, duration, startX: 397, startY: direction === 'up' ? 685 : 230,
      });
      await new Promise<void>((resolve) => setTimeout(resolve, pause));
    }

    const measurements = await readFileScrollMeasurements(page);

    await info.attach('TypeScript cards after the mixed swipes', {
      body: await screen.screenshot(), contentType: 'image/png',
    });
    await info.attach('TypeScript file scroll measurements', {
      body: JSON.stringify(measurements), contentType: 'application/json',
    });
    expect(measurements.fileCount).toBeGreaterThanOrEqual(8);
    expect(measurements.fileHeightRange).toBeGreaterThan(20);
    expect(measurements.forwardDistance).toBeGreaterThan(300);
    expect(measurements.reverseDistance).toBeGreaterThan(100);
    expect(measurements.contentHeightChange).toBeLessThanOrEqual(1);
    expect(measurements.filePositionChange).toBeLessThanOrEqual(1);
  });
}

test('typing Eve keeps the landing search above the iPhone Safari keyboard', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  try {
    await screen.swipe('up', { distance: 180, startX: 29, startY: 490 });
    await scrollToFeatureProgress(page, 0.09);
    await screen.getByRole('button', {
      name: 'Expand code example activity/api-request.ts',
    }).waitFor({ state: 'visible' });
    await scrollToFeatureProgress(page, 0.71);
    await expect.poll(() => page.evaluate(() => {
      const trigger = document.querySelector('.SearchIllustration__action button');
      const bounds = trigger?.getBoundingClientRect();

      return !!trigger && !!bounds && trigger.contains(document.elementFromPoint(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
      ));
    })).toBe(true);
    await tapButton(page, screen, 'Try searching GitHub’s API');

    const dialog = page.getByRole('dialog', {
      name: 'Search generated files and directories',
    });

    await dialog.getByRole('combobox').waitFor({ state: 'visible' });
    await focusSafariSearchInput(screen, 'Try something like "PublicEvent"');
    await typeSafariSearchQuery(screen, 'Eve');
    await expect.poll(() => screen.keyboard.isVisible()).toBe(true);
    await dialog.getByRole('option', { name: /Event/i }).first()
      .waitFor({ state: 'visible' });

    await expect.poll(() => page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>('input[role="combobox"]');
      const list = document.querySelector('[role="listbox"]');
      const suggestions = list?.closest('.MuiAutocomplete-paper');
      const drawer = input?.closest('.MuiDrawer-paper');
      const backdrop = document.querySelector('.SearchDrawer__root .MuiBackdrop-root');
      const viewport = window.visualViewport;

      if (!input || !list || !suggestions || !drawer || !backdrop || !viewport) {
        return null;
      }

      const source = input.getBoundingClientRect();
      const results = suggestions.getBoundingClientRect();
      const bottom = viewport.offsetTop + viewport.height;
      const edge = document.elementFromPoint(4, bottom - 4);

      const areSurfacesOpaque = [drawer, suggestions].every((surface) => {
        const style = getComputedStyle(surface);

        return style.backgroundImage === 'none'
          && style.backgroundColor.startsWith('rgb(');
      });

      return {
        backdropCoversEdge: backdrop.contains(edge),
        focusedQuery: document.activeElement === input ? input.value : null,
        inputFits: source.top >= viewport.offsetTop - 1,
        listFits: results.top >= source.bottom && results.bottom <= bottom + 1,
        listScrollsWithinResults: list.scrollHeight > list.clientHeight
          && list.getBoundingClientRect().bottom <= results.bottom,
        scale: viewport.scale,
        areSurfacesOpaque,
      };
    })).toMatchObject({
      backdropCoversEdge: true,
      focusedQuery: 'Eve',
      inputFits: true,
      listFits: true,
      listScrollsWithinResults: true,
      scale: 1,
      areSurfacesOpaque: true,
    });

    await info.attach('Light theme search results with the native keyboard', {
      body: await screen.screenshot(), contentType: 'image/png',
    });
  }
  finally {
    await page.evaluate(resetStoredThemeMode, themeModeStorageKeys);
  }
});

test('light Playground menu fits iPhone Safari and restores the wordmark', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  try {
    await openHeroPlayground(page, screen);

    const opener = screen.getByRole('button', { name: /^Open navigation menu$/ });
    const closer = screen.getByRole('button', { name: /^Close navigation menu$/ });
    const menu = page.getByRole('region', { name: 'Navigation overlay' });

    await opener.tap();
    await menu.getByRole('link', { name: 'Return to landing', exact: true })
      .waitFor({ state: 'visible', timeout: 15_000 });
    await expect.poll(() => page.evaluate(() => {
      const region = document.querySelector('[aria-label="Navigation overlay"]');
      const surface = region?.closest('.MuiDrawer-paper');
      const footer = region?.querySelector('[aria-label="Navigation contact"]');
      const viewport = window.visualViewport;

      if (!region || !surface || !footer || !viewport) {
        return null;
      }

      const panel = surface.getBoundingClientRect();
      const bottom = viewport.offsetTop + viewport.height;

      return {
        left: Math.round(panel.left),
        coversViewportTop: Math.abs(panel.top - viewport.offsetTop) <= 1,
        contentStartsNearTop: (region.getBoundingClientRect().top - viewport.offsetTop)
          < 32,
        footerFits: footer.getBoundingClientRect().bottom < bottom - 8,
      };
    })).toMatchObject({
      left: 0,
      coversViewportTop: true,
      contentStartsNearTop: true,
      footerFits: true,
    });

    await info.attach('Light Playground menu above the address bar', {
      body: await screen.screenshot(), contentType: 'image/png',
    });

    await closer.tap();
    await menu.waitFor({ state: 'hidden' });
    await expect.poll(() => page.evaluate(() => {
      const logo = document.querySelector('[data-playground-status-artwork] svg');
      const toolbar = document.querySelector('[aria-label="Playground toolbar"]');
      const viewport = window.visualViewport;

      if (!logo || !toolbar || !viewport) {
        return false;
      }

      return getComputedStyle(logo).visibility === 'visible'
        && logo.getBoundingClientRect().bottom < viewport.offsetTop
        && Math.abs(toolbar.getBoundingClientRect().top - viewport.offsetTop) <= 1;
    })).toBe(true);

    await info.attach('Wordmark restored behind the Safari status bar', {
      body: await screen.screenshot(), contentType: 'image/png',
    });
  }
  finally {
    await page.evaluate(resetStoredThemeMode, themeModeStorageKeys);
  }
});

test('Pet store conversion from Unified UI fills behind both Safari bars', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);

  // Safari can defer Web Inspector calls while the native swipe is coasting.
  // This heading moves with the document, unlike the sticky hero controls.
  const heading = screen.getByRole('text', { name: /^Complexity management$/ });
  const { y: initialTop } = await heading.boundingBox();

  await screen.swipe('up', { distance: 190, startX: 28, startY: 490 });
  await expect.poll(async () => {
    const { y: top } = await heading.boundingBox();
    const { y: nextTop } = await heading.boundingBox();

    return top < initialTop && nextTop === top;
  }).toBe(true);

  await scrollToFeatureProgress(page, 16.9 / 17);
  await page.evaluate(() => {
    const fetchResource = window.fetch.bind(window);

    const holdConversion = new Promise<void>((resolve) => {
      const release = (): void => resolve();

      window.addEventListener('release-pet-store-conversion', release, { once: true });
    });

    window.fetch = async (input, init) => {
      if (input === '/api/specification' && init?.method === 'POST') {
        await holdConversion;
      }

      return fetchResource(input, init);
    };
  });

  try {
    await screen.getByRole('button', { name: /^Simplest pet store$/ }).tap();
    await page.getByRole('status', { name: 'Specification is converting' })
      .waitFor({ state: 'visible' });

    const frame = await captureSafariFrame(page, screen, 'Cancel conversion');
    const chrome = await sampleSafariChrome(page, frame);

    await info.attach('Pet store conversion from Unified UI', {
      body: frame.body, contentType: 'image/png',
    });

    expect(chrome.topSeam).toBeLessThan(5);
    expect(chrome.bottomSeam).toBeLessThan(5);
  }
  finally {
    await page.evaluate(() => {
      window.dispatchEvent(new Event('release-pet-store-conversion'));
    });
  }
});

test('iPhone Safari defaults to System appearance for a fresh visit', async ({
  device, request, screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request);

  await page.evaluate(resetStoredThemeMode, themeModeStorageKeys);
  await page.reload();
  await expect.poll(() => page.getByRole('button', { name: 'Theme: System' }).count())
    .toBe(1);
  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();

  const theme = page.getByRole('group', { name: 'Theme', exact: true });
  const system = theme.getByRole('button', { name: 'System', exact: true });

  await expect.poll(() => system.getAttribute('aria-pressed')).toBe('true');
  await attachSafariScreenshot(testInfo, screen, 'System appearance on a fresh visit');
});

test('the Safari JSON editor scrolls sideways without a floating scrollbar', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openHeroPlayground(page, screen);
  await tapButton(page, screen, 'JSON Schema');
  await page.getByRole('textbox', { name: 'Source schema code editor' })
    .waitFor({ state: 'attached' });

  interface EditorScroll {
    offset: number;
    showsTrack: boolean;
  }

  const measure = (): Promise<EditorScroll> => page.evaluate(() => {
    const editor = document.querySelector('.Playground__source .monaco-editor');
    const code = editor?.querySelector<HTMLElement>('.lines-content');
    const track = editor?.querySelector<HTMLElement>('.scrollbar.horizontal');

    if (!code || !track) {
      throw new Error('The JSON editor has no scroll surface.');
    }

    const bounds = track.getBoundingClientRect();

    return {
      offset: code.offsetLeft,
      showsTrack: bounds.height > 0 && getComputedStyle(track).visibility !== 'hidden',
    };
  });

  const initial = await measure();

  await screen.swipe('left', { distance: 185, duration: 450, startX: 337, startY: 430 });
  await expect.poll(async () => {
    const { offset } = await measure();

    return offset;
  }).toBeLessThan(initial.offset);

  const current = await measure();

  expect(current.showsTrack).toBe(false);

  await info.attach('JSON editor after horizontal scrolling', {
    body: await screen.screenshot(), contentType: 'image/png',
  });
});

test('Safari aligns GitHub declaration icons with their generated lines', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await openGitHubPlayground(page, screen);
  await tapButton(page, screen, 'TypeScript');
  await tapButton(page, screen, 'Show all');

  const beforeScroll = await captureSafariFrame(page, screen);
  const original = await sampleSafariChrome(page, beforeScroll, true);

  await screen.swipe('up', { distance: 210, duration: 550, startX: 397, startY: 685 });

  // The list renders only the cards near its scroll position.
  await expect.poll(() => page.evaluate(() => {
    const target = document.querySelector(
      '[aria-label="Generated code editor for _common/alert-number.ts"]',
    );

    if (target) {
      // Center the file without leaving Safari's document shifted.
      const documentTop = window.scrollY;

      target.scrollIntoView({ block: 'center', behavior: 'instant' });
      window.scrollTo({ top: documentTop, behavior: 'instant' });

      return true;
    }

    const list = document.querySelector('[aria-label="Generated file details"]');

    list?.scrollBy({ top: list.clientHeight * 0.8, behavior: 'instant' });

    return false;
  }), { timeout: 35_000 }).toBe(true);

  const checkIcons = async (caption: string): Promise<void> => {
    const frame = await captureSafariFrame(page, screen);
    const icons = await measureDeclarationIcons(page, frame);
    const chrome = await sampleSafariChrome(page, frame, true);

    expect(paintedPixelFraction(chrome.wordmark, original.wordmark), caption)
      .toBeLessThan(0.15);
    await info.attach(caption, { body: frame.body, contentType: 'image/png' });

    for (const icon of icons) {
      expect(icon.offset, icon.name).toBeLessThanOrEqual(1);
      expect(icon.paintedPixels, icon.name).toBeGreaterThan(0);
    }
  };

  await checkIcons('GitHub declaration icons beside their export lines');

  const editorName = 'Generated code editor for _common/alert-updated-at.ts';
  const editor = await page.getByRole('region', { name: editorName }).boundingBox();

  const button = page.getByRole('button', {
    name: /^Reveal AlertUpdatedAt in source schema/,
  });
  const before = await button.boundingBox();

  assert(editor, 'The timestamp editor must be visible before the swipe.');
  assert(before, 'The declaration button must be visible before the swipe.');

  const start = await nativeSafariPoint(page, screen, {
    x: editor.x + editor.width * 0.75,
    y: before.y + before.height / 2,
  });

  const readScrollLeft = (): Promise<number> => page.evaluate((name) => {
    return document.querySelector(`pre[aria-label="${name}"]`)?.scrollLeft ?? 0;
  }, editorName);
  const initialScrollLeft = await readScrollLeft();

  await screen.swipe('left', {
    distance: 160, duration: 450, startX: start.x, startY: start.y,
  });
  await expect.poll(readScrollLeft).toBeGreaterThan(initialScrollLeft + 20);

  const after = await button.boundingBox();

  assert(after, 'The declaration button must still be visible after the swipe.');

  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
  await checkIcons('GitHub declaration icons after horizontal scrolling');
});
