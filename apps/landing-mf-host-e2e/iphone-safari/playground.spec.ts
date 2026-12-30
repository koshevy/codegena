import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import {
  attachSafariTab,
  openReturningSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import {
  captureSafariFrame,
  paintedPixelFraction,
  sampleSafariChrome,
} from './safari-native-surface';
import { withScreenShotMasks } from './with-screenshot-masks';

const onePassword = '1Password small API set (67 declarations)';

async function recordDolly(page: Page): Promise<void> {
  await page.evaluate(() => {
    const selector = '[data-testid="mobile-playground-dolly"]';
    const deadline = performance.now() + 8000;

    function sample(): void {
      const cover = document.querySelector(selector);

      if (cover) {
        const viewport = window.visualViewport;
        const width = viewport?.width ?? window.innerWidth;
        const height = viewport?.height ?? window.innerHeight;
        const bounds = cover.getBoundingClientRect();
        const style = getComputedStyle(cover);
        const progress = Number(style.getPropertyValue('--dolly-inset'));

        if (progress > 0 && progress < 1) {
          document.body.dataset['dollyExpanded'] = 'true';
        }

        if (progress === 0
          && bounds.width >= width
          && bounds.height >= height
          && [[1, 1], [width - 2, 1], [1, height - 2], [width - 2, height - 2]]
            .every(([x, y]) => document.elementFromPoint(x, y) === cover)) {
          document.body.dataset['dollyCovered'] = 'true';

          return;
        }
      }

      if (performance.now() < deadline) {
        requestAnimationFrame(sample);
      }
    }

    sample();
  });
}

test('iPhone Safari fills the viewport and opens only the central panel', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const opener = page.getByRole('button', { name: 'Open navigation menu' });

  await scrollToFeatureProgress(page, 16 / 17);
  await page.getByRole('button', { name: onePassword, exact: true })
    .waitFor({ state: 'visible' });
  await recordDolly(page);
  await screen.getByRole('button', { name: onePassword }).tap();

  const playground = page.getByRole('main', { name: 'Specification playground' });

  await playground.waitFor({ state: 'visible' });

  const toolbar = playground.getByRole('group', { name: 'Playground toolbar' });

  await toolbar.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible' });
  expect(await toolbar.getByText('Schema playground', { exact: true }).count()).toBe(0);
  expect(await toolbar.getByRole('button', { name: 'Appearance preferences' })
    .count()).toBe(0);
  expect(await toolbar.getByRole('link', { name: 'View project on GitHub' })
    .count()).toBe(0);
  await playground.getByRole('button', { name: 'Search in files and directories' })
    .getByText('⇧⇧', { exact: true }).waitFor({ state: 'hidden' });
  expect(await page.evaluate(() => [
    document.body.dataset['dollyExpanded'],
    document.body.dataset['dollyCovered'],
  ])).toEqual(['true', 'true']);
  expect(await playground.getByRole('separator', { name: /^Resize / }).count()).toBe(0);
  expect(await playground.getByRole('region', { name: 'Generated file details' })
    .count()).toBe(0);
  expect(await playground.getByRole('textbox', { name: 'Source schema code editor' })
    .count()).toBe(0);
  await playground.getByRole('button', { name: 'List', exact: true }).click();

  const tree = playground.getByRole('tree', { name: 'Generated files' });

  await tree.getByRole('button', { name: 'Expand index.ts', exact: true }).click();
  await tree.getByRole('button', {
    name: 'Reveal warnings for Api1PasswordConnect',
    exact: true,
  }).click();

  const details = playground.getByRole('region', { name: 'Generated file details' });

  await details.getByRole('article', { name: /^Warning:/ })
    .getByText(/Property "maximum"/).first().waitFor({ state: 'visible' });
  await toolbar.getByRole('button', { name: 'Navigate', exact: true }).click();

  const openerBounds = await opener.boundingBox();

  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();

  const menu = page.getByRole('navigation', { name: 'Navigation drawer' });
  const close = page.getByRole('button', { name: 'Close navigation menu' });
  const choices = page.getByRole('group', { name: 'Examples', exact: true });
  const current = choices.getByRole('button', { name: onePassword, exact: true });

  await menu.getByRole('link', { name: 'Return to landing', exact: true })
    .waitFor({ state: 'visible' });
  expect(await menu.getByRole('link').count()).toBe(1);
  await expect.poll(() => close.boundingBox()).toEqual(openerBounds);
  await expect.poll(() => page.evaluate(() => {
    const button = document.querySelector('[aria-label="Close navigation menu"]');
    const canvas = document.createElement('canvas').getContext('2d');

    if (!button || !canvas) {
      return false;
    }

    canvas.fillStyle = getComputedStyle(button).backgroundColor;
    canvas.fillRect(0, 0, 1, 1);

    return canvas.getImageData(0, 0, 1, 1).data[3] === 255;
  })).toBe(true);
  await expect.poll(() => current.getAttribute('aria-pressed')).toBe('true');
  expect(await page.evaluate(() => {
    const examples = document.querySelector('[role="group"][aria-label="Examples"]');
    const choice = examples?.querySelector('button');

    return choice ? getComputedStyle(choice).fontSize : null;
  })).toBe('16px');
  await page.getByRole('group', { name: 'Navigation contact' })
    .getByRole('link', { name: 'GitHub', exact: true }).waitFor({ state: 'visible' });

  await expect.poll(() => page.evaluate(() => {
    const navigation = document.querySelector('nav[aria-label="Navigation drawer"]');
    const returnLink = navigation?.querySelector('a');
    const switcher = navigation?.querySelector('[role="group"][aria-label="Theme"]');
    const examplesHeading = navigation?.querySelector('h2');

    if (!returnLink || !switcher || !examplesHeading) {
      return false;
    }

    const bounds = switcher.getBoundingClientRect();
    const rootFontSize = getComputedStyle(document.documentElement).fontSize;
    const expectedGap = 2 * Number(rootFontSize.replace('px', ''));
    const above = bounds.top - returnLink.getBoundingClientRect().bottom;
    const below = examplesHeading.getBoundingClientRect().top - bounds.bottom;

    return Math.abs(above - expectedGap) < 0.5
      && Math.abs(below - expectedGap) < 0.5;
  })).toBe(true);

  const theme = page.getByRole('group', { name: 'Theme', exact: true });

  for (const name of ['Light', 'Dark']) {
    const choice = theme.getByRole('button', { name, exact: true });

    await choice.click();
    await expect.poll(() => choice.getAttribute('aria-pressed')).toBe('true');
  }

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'playground-navigation.png',
  );

  await screen.getByRole('button', { name: 'Close navigation menu' }).tap();
  await menu.waitFor({ state: 'hidden' });
  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();
  await choices.getByRole('button', { name: 'Simplest pet store', exact: true }).click();
  await page.getByRole('dialog', { name: 'Simplest pet store demo' })
    .getByRole('group', { name: 'Playground toolbar' })
    .waitFor({ state: 'visible' });
});

interface PlaygroundPanelBounds {
  contentFillsPanel: boolean;
  contentFitsAboveToolbar: boolean;
  panelReachesBehindToolbar: boolean;
  panelPadding: string;
  rootPadding: string;
}

function readPlaygroundPanel(
  page: Page,
  surface: string,
): Promise<PlaygroundPanelBounds | null> {
  return page.evaluate((selector) => {
    const root = document.querySelector('.Playground__root');
    const panel = root?.querySelector('.Playground__generated');
    const content = panel?.querySelector(selector);
    const viewport = window.visualViewport;

    if (!root || !panel || !content || !viewport) {
      return null;
    }

    const viewportBottom = viewport.offsetTop + viewport.height;
    const panelBottom = panel.getBoundingClientRect().bottom;
    const contentBottom = content.getBoundingClientRect().bottom;

    return {
      rootPadding: getComputedStyle(root).paddingBottom,
      panelReachesBehindToolbar: panelBottom - viewportBottom >= 64,
      panelPadding: getComputedStyle(panel).paddingBottom,
      contentFitsAboveToolbar: contentBottom <= viewportBottom + 1,
      contentFillsPanel: contentBottom >= panelBottom - 1,
    };
  }, surface);
}

test('iPhone Safari fills behind the toolbar and keeps Playground controls reachable',
  async ({ device, request, screen }) => {
    const page = await openReturningSafariLanding(device, request);

    await scrollToFeatureProgress(page, 16 / 17);
    await screen.getByRole('button', { name: onePassword }).tap();

    const playground = page.getByRole('main', { name: 'Specification playground' });

    await playground.getByRole('button', { name: 'Graph', exact: true }).click();
    await playground.getByRole('heading', { name: 'Declaration Api1PasswordConnect' })
      .waitFor({ state: 'visible' });

    await expect.poll(() => readPlaygroundPanel(page, '.react-flow')).toMatchObject({
      rootPadding: '0px',
      panelPadding: '0px',
      panelReachesBehindToolbar: true,
      contentFitsAboveToolbar: false,
      contentFillsPanel: true,
    });

    await expect.poll(() => readPlaygroundPanel(page, '.react-flow__controls'))
      .toMatchObject({ contentFitsAboveToolbar: true });

    const graphViewport = playground.locator('.react-flow__viewport');
    const initialTransform = await graphViewport.getAttribute('style');

    await screen.getByRole('button', { name: 'Zoom In' }).tap();
    await expect.poll(() => graphViewport.getAttribute('style'))
      .not.toBe(initialTransform);

    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page),
    ).toMatchSnapshot('playground-graph-at-toolbar.png');

    await playground.getByRole('button', { name: 'List', exact: true }).click();

    const tree = playground.getByRole('tree', { name: 'Generated files' });

    for (const directory of ['items', 'activity', '_common']) {
      await tree.getByRole('button', { name: `Expand ./${directory}`, exact: true })
        .click();
    }

    await expect.poll(() => readPlaygroundPanel(page, '.GeneratedFilesList__root'))
      .toMatchObject({
        rootPadding: '0px',
        panelPadding: '0px',
        panelReachesBehindToolbar: true,
        contentFitsAboveToolbar: false,
        contentFillsPanel: true,
      });

    const initialScroll = await page.evaluate(() => (
      document.querySelector('.GeneratedFilesList__root')?.scrollTop ?? 0
    ));

    await screen.swipe('up', { distance: 420, startX: 145, startY: 660 });
    await expect.poll(() => page.evaluate((previousScroll) => {
      const list = document.querySelector('.GeneratedFilesList__root');
      const lastFile = list?.querySelector('[data-node-id="index.ts"]');
      const viewport = window.visualViewport;

      if (!list || !lastFile || !viewport) {
        return false;
      }

      const viewportBottom = viewport.offsetTop + viewport.height;
      const fileBounds = lastFile.getBoundingClientRect();

      return list.scrollTop > previousScroll
        && fileBounds.top >= list.getBoundingClientRect().top
        && fileBounds.bottom <= viewportBottom;
    }, initialScroll)).toBe(true);
  });

test('iPhone Safari keeps 1Password graph declarations and edges visible',
  async ({ device, request, screen }) => {
    const page = await openReturningSafariLanding(device, request, 'light', {
      testingMode: true,
    });

    await scrollToFeatureProgress(page, 16 / 17);
    await screen.getByRole('button', { name: onePassword }).tap();

    const playground = page.getByRole('main', { name: 'Specification playground' });
    const graph = playground.locator('.react-flow');
    const placement = graph.locator('.react-flow__edge[data-id=".->index.ts"]');
    const declaration = graph.getByRole('heading', {
      name: 'Declaration Api1PasswordConnect',
    });

    await playground.getByRole('button', { name: 'Graph', exact: true }).click();
    await declaration.waitFor({ state: 'visible' });
    await placement.waitFor({ state: 'visible' });

    const beforeSearch = await captureSafariFrame(page, screen);
    const original = await sampleSafariChrome(page, beforeSearch, true);

    await page.evaluate(() => {
      const canvas = document.querySelector<HTMLElement>('.react-flow');

      if (!canvas) {
        throw new Error('The initial graph is missing.');
      }

      const observer = new MutationObserver(() => {
        const edge = canvas.querySelector('.react-flow__edge[data-id=".->index.ts"]');
        const node = canvas.querySelector('[data-id="index.ts::Api1PasswordConnect"]');
        const isVisible = edge && node
          && getComputedStyle(edge).visibility === 'visible'
          && getComputedStyle(node).visibility === 'visible';

        if (isVisible) {
          return;
        }

        canvas.dataset['interrupted'] = 'true';
        observer.disconnect();
      });

      observer.observe(canvas, {
        attributeFilter: ['style'],
        childList: true,
        subtree: true,
      });
    });

    await playground.getByRole('button', { name: 'Search in files and directories' })
      .click();
    await page.getByRole('combobox', { name: /^Search generated files,/ })
      .fill('error-response.ts');
    await page.getByRole('option', { name: /_common\/error-response[.]ts/ })
      .first().click();

    await graph.getByRole('heading', { name: 'Declaration ErrorResponse', exact: true })
      .waitFor({ state: 'visible' });
    await graph.locator('.react-flow__edge[data-id="_common->_common/error-response.ts"]')
      .waitFor({ state: 'visible' });
    expect(await graph.getAttribute('data-interrupted')).toBeNull();
    await expect.poll(() => page.evaluate(() => {
      const edge = document.querySelector(
        '[data-id="_common->_common/error-response.ts"]',
      );
      const path = edge?.querySelector('.react-flow__edge-path');

      return path && getComputedStyle(path).animationName;
    })).toBe('none');

    let frame = beforeSearch;

    await expect.poll(async () => {
      frame = await captureSafariFrame(page, screen);

      const restored = await sampleSafariChrome(page, frame, true);

      return paintedPixelFraction(restored.wordmark, original.wordmark);
    }, { message: 'Safari restores the Playground wordmark after graph search' })
      .toBeLessThan(0.15);
    playwrightExpect(await withScreenShotMasks(frame.body, screen, page)).toMatchSnapshot(
      'graph-after-error-response-search.png',
    );
  });

test('iPhone Safari bypasses a stale cached Playground entry', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);

  const staleEntry = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const controller = navigator.serviceWorker.controller;

    if (!controller) {
      throw new Error('Safari has no active service worker.');
    }

    const workerUrl = new URL(controller.scriptURL);
    const buildId = workerUrl.searchParams.get('buildId');

    if (!buildId) {
      throw new Error('Safari’s service worker has no build ID.');
    }

    const scope = encodeURIComponent(registration.scope);
    const key = `codegena-files:${scope}:${encodeURIComponent(buildId)}`;
    const cache = await caches.open(key);
    const entry = '/playground-remote/remoteEntry.js';

    // Model a cached entry left behind when deployment replaced its chunks.
    await cache.put(entry, new Response(
      'import("/playground-remote/obsolete.0000000000000000.js")',
      { headers: { 'Content-Type': 'text/javascript' } },
    ));

    return { entry, key };
  });

  try {
    await scrollToFeatureProgress(page, 16 / 17);
    await screen.getByRole('button', { name: onePassword }).tap();

    const playground = page.getByRole('main', { name: 'Specification playground' });

    await playground.waitFor({ state: 'visible', timeout: 30_000 });
    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page),
    ).toMatchSnapshot('recovered-playground.png');
  }
  finally {
    await page.evaluate(async ({ entry, key }) => {
      const cache = await caches.open(key);

      await cache.delete(entry);
    }, staleEntry);
  }
});

test('iPhone Safari offers a way back from an unavailable Playground', async ({
  device,
  request,
  screen,
}) => {
  const landing = await openReturningSafariLanding(device, request);
  const landingUrl = await landing.evaluate(() => window.location.href);
  const spec = encodeURIComponent('/specifications/missing.json');
  const url = new URL(landingUrl);

  url.pathname = `/playground/${spec}`;
  await device.openUrl(url.href);

  const page = await attachSafariTab(device, url.href);

  await page.getByRole('heading', { name: 'Couldn’t open Playground' })
    .waitFor({ state: 'visible' });
  expect(await page.getByRole('button', { name: 'Reload page' }).count()).toBe(1);

  const frame = await captureSafariFrame(page, screen, 'Reload page');

  playwrightExpect(await withScreenShotMasks(frame.body, screen, page)).toMatchSnapshot(
    'playground-error-recovery.png',
  );

  const chrome = await sampleSafariChrome(page, frame);

  expect(chrome.topSeam, 'The recovery surface joins the Safari status bar')
    .toBeLessThan(5);
  expect(chrome.bottomSeam, 'The recovery surface joins the Safari address bar')
    .toBeLessThan(5);
  await screen.getByRole('link', { name: 'Return to landing' }).tap();

  const returned = await attachSafariTab(device, landingUrl);

  await returned.getByRole('region', { name: 'Welcome' })
    .waitFor({ state: 'visible' });
});
