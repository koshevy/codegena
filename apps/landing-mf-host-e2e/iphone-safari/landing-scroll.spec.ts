import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import assert from 'node:assert/strict';
import { expect as playwrightExpect } from 'playwright/test';

import {
  expectFeatureProgress,
  openReturningSafariLanding,
  scrollToFeatureProgress,
  waitForCodePreview,
  waitForUnifiedUiHeading,
} from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';
import { type RectMask, withScreenShotMasks } from './with-screenshot-masks';

interface FeatureStop {
  checkPreviewText?: boolean;
  illustration?: string;
  kicker: string;
  progress: number;
  snapshot?: string;
  waitForContent?: (page: Page) => Promise<void>;
}

const dataEngineStop = {
  illustration: '[data-illustration="search"]',
  kicker: '04 / COMPREHENSIVE DATA ENGINE',
  progress: 0.71,
} satisfies FeatureStop;

const featureStops: readonly FeatureStop[] = [
  {
    checkPreviewText: true,
    kicker: '01 / JSON SCHEMA',
    progress: 0.09,
    snapshot: 'json-schema.png',
    waitForContent: (page) => waitForCodePreview(page, 'activity/api-request.ts'),
  },
  {
    checkPreviewText: true,
    kicker: '02 / CLI',
    progress: 0.46,
    snapshot: 'cli.png',
  },
  {
    checkPreviewText: true,
    kicker: '03 / FOLDERING',
    progress: 0.55,
    snapshot: 'foldering.png',
  },
  dataEngineStop,
  {
    illustration: '[data-illustration="ide"]',
    kicker: '05 / IDE PLUGINS',
    progress: 0.83,
    snapshot: 'ide-plugins.png',
  },
  {
    kicker: '06 / UNIFIED UI',
    progress: 0.94,
    snapshot: 'unified-ui.png',
    waitForContent: waitForUnifiedUiHeading,
  },
];

const peels = [
  {
    name: 'code example activity/api-request.ts',
    snapshot: 'expanded-api-request.png',
    dialog: 'code example: activity/api-request.ts',
    progress: 0.09,
    viewport: '[role="group"][aria-hidden="false"] pre',
    lastItem: 'code > [data-line]:last-child',
  },
  {
    name: 'CLI terminal',
    snapshot: 'expanded-cli.png',
    dialog: 'CLI terminal output',
    progress: 0.46,
    viewport: '[aria-label="Simulated CLI output"]',
    lastItem: ':scope > div > :last-child',
  },
  {
    name: 'foldering example oas3-onepassword-connect.json',
    snapshot: 'expanded-foldering-tree.png',
    dialog: 'foldering example: oas3-onepassword-connect.json',
    progress: 0.55,
    viewport: '.GeneratedFilesList__root',
    lastItem: '[role="tree"] > [role="treeitem"]:last-child',
  },
  {
    name: 'foldering example items/update-subset-attributes/index.ts',
    snapshot: 'expanded-foldering-file.png',
    dialog: 'foldering example: items/update-subset-attributes/index.ts',
    progress: 0.61,
    viewport: '[role="group"][aria-hidden="false"] pre',
    lastItem: 'code > [data-line]:last-child',
  },
] as const;

async function expectSurfaceAtBottom(
  page: Page,
  selector: string,
  behindToolbar = 0,
  { scrollToDocumentBottom = false }: { scrollToDocumentBottom?: boolean } = {},
): Promise<void> {
  await expect.poll(() => page.evaluate(({
    surfaceSelector, overhang, shouldScroll,
  }) => {
    const surface = document.querySelector(surfaceSelector);
    const viewport = window.visualViewport;

    if (!surface || !viewport) {
      return false;
    }

    const bottom = viewport.offsetTop + viewport.height;
    const edge = document.elementFromPoint(window.innerWidth / 2, bottom - 1);

    const coversBottom = surface.getBoundingClientRect().bottom >= bottom - 1 + overhang
      && surface.contains(edge);

    if (!coversBottom && shouldScroll && document.scrollingElement) {
      window.scrollTo({
        top: document.scrollingElement.scrollHeight,
        behavior: 'instant',
      });
    }

    return coversBottom;
  }, {
    surfaceSelector: selector,
    overhang: behindToolbar,
    shouldScroll: scrollToDocumentBottom,
  }), {
    message: `The ${selector} surface extends ${behindToolbar}px behind the toolbar`,
  }).toBe(true);
}

async function expectPeelContentClearsToolbar(
  page: Page,
  { viewport: peelViewport, lastItem }: typeof peels[number],
): Promise<void> {
  await expect.poll(() => page.evaluate(({ scrollSelector, itemSelector }) => {
    const port = document.querySelector(`[role="dialog"] ${scrollSelector}`);
    const item = port?.querySelector(itemSelector);
    const viewport = window.visualViewport;

    if (!port || !item || !viewport) {
      return false;
    }

    port.scrollTop = port.scrollHeight;

    const itemBounds = item.getBoundingClientRect();
    const viewportBottom = viewport.offsetTop + viewport.height;

    return itemBounds.top >= port.getBoundingClientRect().top
      && itemBounds.bottom <= viewportBottom - 4;
  }, { scrollSelector: peelViewport, itemSelector: lastItem }), {
    message: `The last item clears the Safari toolbar in ${peelViewport}`,
  }).toBe(true);
}

async function captureFeatureSurface(
  page: Page,
  screen: Screen,
  { checkPreviewText, illustration, kicker }: FeatureStop,
): Promise<Buffer> {
  if (!illustration && !checkPreviewText) {
    return screen.screenshot();
  }

  const frame = await captureSafariFrame(page, screen);
  const chrome = await sampleSafariChrome(page, frame);

  if (checkPreviewText) {
    expect(chrome.bottomPreviewPixels, `${kicker} paints text under the address bar`)
      .toBeGreaterThan(200);
  }
  else {
    expect(chrome.bottomSeam, `${kicker} paints below the address bar`)
      .toBeLessThan(14);
  }

  return frame.body;
}

async function checkFeatureStop(
  page: Page,
  screen: Screen,
  stop: FeatureStop,
): Promise<void> {
  const { illustration, kicker, progress, snapshot, waitForContent } = stop;

  await scrollToFeatureProgress(page, progress);
  await page.getByText(kicker, { exact: true }).waitFor({ state: 'visible' });
  await expectSurfaceAtBottom(
    page,
    illustration ?? '.FeatureSections__stage',
    illustration ? 32 : 0,
  );

  if (waitForContent) {
    await waitForContent(page);
    await expectFeatureProgress(page, progress);
  }

  const screenshot = await captureFeatureSurface(page, screen, stop);

  if (snapshot) {
    playwrightExpect(await withScreenShotMasks(screenshot, screen, page))
      .toMatchSnapshot(snapshot);
  }
}

function readBlobY(page: Page): Promise<number> {
  return page.evaluate(() => (
    document.querySelector('[aria-label="Current feature scroll progress"]')
      ?.getBoundingClientRect().y ?? 0
  ));
}

test.use({ video: 'on' });

test('iPhone Safari keeps the full landing scroll clear of its toolbar', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const blob = page.getByRole('progressbar', { name: 'Current feature scroll progress' });

  await page.getByRole('heading', { name: /^Codegena — OpenAPI and JSON Schema/ })
    .waitFor({ state: 'visible' });
  await expectSurfaceAtBottom(page, '[aria-label="Welcome"]');
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'hero-with-expanded-toolbar.png',
  );

  const expandedHeight = await page.evaluate(() => window.visualViewport?.height ?? 0);

  await screen.swipe('up', { distance: 150, startX: 12, startY: 275 });
  await expect.poll(() => page.evaluate(() => window.visualViewport?.height ?? 0))
    .toBeGreaterThan(expandedHeight);

  const compactHeight = await page.evaluate(() => window.visualViewport?.height ?? 0);

  await scrollToFeatureProgress(page, 0.035);

  await expect.poll(() => page.evaluate(() => {
    const progress = document.querySelector(
      '[aria-label="Current feature scroll progress"]',
    );

    return progress && getComputedStyle(progress, '::before').animationName;
  }), { message: 'The CSS blob is static in testing mode' }).toBe('none');
  expect(await blob.locator('canvas').count()).toBe(0);

  const initialBlobY = await readBlobY(page);

  await screen.swipe('up', { distance: 85, duration: 600, startX: 30, startY: 415 });
  await expect.poll(() => readBlobY(page)).toBeGreaterThan(initialBlobY);

  for (const stop of featureStops) {
    await checkFeatureStop(page, screen, stop);
  }

  const ideologyScreenshotOffset = 61;

  const ideologyPosition = await page.evaluate((offset) => {
    const heading = document.querySelector('#ideology');

    if (!heading) {
      throw new Error('The Ideology heading is missing.');
    }

    const { style } = document.documentElement;
    const previousAnchor = style.getPropertyValue('overflow-anchor');
    const anchorPriority = style.getPropertyPriority('overflow-anchor');
    const anchorTop = window.scrollY + heading.getBoundingClientRect().top;
    const scrollTop = Math.round(anchorTop) + offset;

    style.setProperty('overflow-anchor', 'none', 'important');
    window.scrollTo({ top: scrollTop, behavior: 'instant' });

    return { scrollTop, previousAnchor, anchorPriority };
  }, ideologyScreenshotOffset);

  try {
    await page.getByRole('heading', { name: 'Complexity management' })
      .waitFor({ state: 'visible' });
    await expectSurfaceAtBottom(page, '[aria-labelledby="landing-ideology-heading"]');
    await expect.poll(() => page.evaluate(() => window.scrollY))
      .toBe(ideologyPosition.scrollTop);

    const screenshot = await withScreenShotMasks(await screen.screenshot(), screen, page);

    expect(await page.evaluate(() => window.scrollY)).toBe(ideologyPosition.scrollTop);
    playwrightExpect(screenshot).toMatchSnapshot('ideology.png');
  }
  finally {
    await page.evaluate(({ previousAnchor, anchorPriority }) => {
      document.documentElement.style.setProperty(
        'overflow-anchor', previousAnchor, anchorPriority,
      );
    }, ideologyPosition);
  }

  await expectSurfaceAtBottom(page, '[aria-label="Site footer"]', 0, {
    scrollToDocumentBottom: true,
  });
  await page.getByRole('contentinfo', { name: 'Site footer' })
    .waitFor({ state: 'visible' });

  const versionBounds = await page.locator('[data-core-package-version]').boundingBox();

  assert(versionBounds, 'The footer core version must be visible.');

  const { body: footerScreenshot, bounds } = await captureSafariFrame(page, screen);
  const scale = await page.evaluate(() => window.devicePixelRatio);

  const footerVersionMask: RectMask = {
    left: Math.floor(versionBounds.x * scale),
    top: Math.floor((versionBounds.y + bounds.top) * scale),
    input: {
      create: {
        width: Math.ceil(versionBounds.width * scale) + 1,
        height: Math.ceil(versionBounds.height * scale) + 1,
        channels: 4,
        background: '#181c22',
      },
    },
  };

  playwrightExpect(
    await withScreenShotMasks(footerScreenshot, screen, page, [footerVersionMask]),
  ).toMatchSnapshot('site-footer.png');

  await screen.swipe('down', { distance: 130, startX: 12, startY: 255 });
  await expect.poll(() => page.evaluate(() => window.visualViewport?.height ?? 0))
    .toBeLessThan(compactHeight);

  for (const { illustration, kicker, progress } of featureStops.toReversed()) {
    await scrollToFeatureProgress(page, progress);
    await page.getByText(kicker, { exact: true }).waitFor({ state: 'visible' });
    await expectSurfaceAtBottom(
      page,
      illustration ?? '.FeatureSections__stage',
      illustration ? 32 : 0,
    );
  }

  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('navigation', { name: 'Navigation drawer' })
    .waitFor({ state: 'visible' });

  const landingScrollTop = await page.evaluate(() => window.scrollY);

  await expect.poll(() => page.evaluate(() => (
    document.querySelector('[aria-label="Navigation overlay"]')
      ?.parentElement?.getBoundingClientRect().left
  ))).toBeCloseTo(0);
  await screen.swipe('up', { distance: 220, startX: 32, startY: 460 });

  const menuPosition = await page.evaluate(() => {
    const overlay = document.querySelector('[aria-label="Navigation overlay"]');
    const drawer = overlay?.parentElement;
    const navigation = overlay?.querySelector('nav');

    return {
      landing: window.scrollY,
      navigation: navigation?.scrollTop,
      drawer: drawer?.scrollTop,
      overflow: drawer ? drawer.scrollHeight - drawer.clientHeight : undefined,
    };
  });

  expect(menuPosition.landing, 'Swiping the menu holds the landing page in place')
    .toBe(landingScrollTop);
  expect(menuPosition.navigation, 'The link list never scrolls independently').toBe(0);

  await expect.poll(() => page.evaluate(() => {
    const overlay = document.querySelector('[aria-label="Navigation overlay"]');
    const paper = overlay?.parentElement;
    const wordmark = overlay?.querySelector('.OverlayFooter__brand');
    const socialLinks = overlay?.querySelector('[aria-label="Social links"]');
    const docs = overlay?.querySelector('[aria-label="Navigation drawer"] a');
    const policies = overlay?.querySelector('[aria-label="Policies"]');
    const viewport = window.visualViewport;

    if (!overlay || !paper || !wordmark || !socialLinks || !docs || !policies
      || !viewport) {
      return false;
    }

    if (paper.getBoundingClientRect().left > 1) {
      return false;
    }

    const toolbarTop = viewport.offsetTop + viewport.height;
    const brand = wordmark.getBoundingClientRect();
    const socials = socialLinks.getBoundingClientRect();
    const footerBottom = Math.max(brand.bottom, socials.bottom);
    const paperBounds = paper.getBoundingClientRect();
    const contentBounds = overlay.getBoundingClientRect();
    const areFooterColumnsAligned = brand.right <= socials.left
      && brand.top < socials.bottom
      && socials.top < brand.bottom
      && Math.abs(brand.left - contentBounds.left) < 1
      && Math.abs(socials.right - contentBounds.right) < 1;

    const policiesOffset = policies.getBoundingClientRect().left
      - docs.getBoundingClientRect().left;

    return paperBounds.top <= 1
      && paperBounds.bottom > toolbarTop
      && footerBottom <= toolbarTop - 16
      && areFooterColumnsAligned
      && Math.abs(policiesOffset) < 1;
  }), {
    message: `The footer clears the toolbar: ${JSON.stringify(menuPosition)}`,
  })
    .toBe(true);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'navigation-footer-after-scrolling.png',
  );
  await page.getByRole('button', { name: 'Close navigation menu' }).click();

  for (const peel of peels) {
    await scrollToFeatureProgress(page, peel.progress);
    await page.getByRole('button', { name: `Expand ${peel.name}`, exact: true }).click();

    const dialog = page.getByRole('dialog', { name: peel.dialog, exact: true });

    await dialog.waitFor({ state: 'visible' });
    await expectSurfaceAtBottom(page, '[role="dialog"]');
    await expectPeelContentClearsToolbar(page, peel);

    const collapse = { name: `Collapse ${peel.name}`, exact: true };
    const frame = await captureSafariFrame(page, screen, {
      native: screen.getByRole('button', collapse),
      web: dialog.getByRole('button', collapse),
    });

    playwrightExpect(await withScreenShotMasks(frame.body, screen, page)).toMatchSnapshot(
      peel.snapshot,
    );

    const chrome = await sampleSafariChrome(page, frame);

    expect(chrome.topSeam, `${peel.name} paints behind Safari’s status bar`)
      .toBeLessThan(14);
    await dialog.getByRole('button', collapse).click();
    await dialog.waitFor({ state: 'hidden' });
  }

  await scrollToFeatureProgress(page, 0.71);
  await page.getByRole('button', { name: 'Try searching GitHub’s API' })
    .waitFor({ state: 'visible' });

  const isSearchCueStill = await page.evaluate(async () => {
    const action = document.querySelector('.SearchIllustration__action');
    const button = action?.querySelector('button');
    const cue = action?.querySelector('.lucide-mouse-pointer-click');

    if (!button || !cue) {
      return false;
    }

    const measureCue = (): { x: number; y: number } => {
      const cueBounds = cue.getBoundingClientRect();
      const buttonBounds = button.getBoundingClientRect();

      return { x: cueBounds.x - buttonBounds.x, y: cueBounds.y - buttonBounds.y };
    };

    const initial = measureCue();
    const start = performance.now();

    while (performance.now() - start < 400) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const current = measureCue();

      if (Math.hypot(current.x - initial.x, current.y - initial.y) > 0.25) {
        return false;
      }
    }

    return true;
  });

  expect(isSearchCueStill, 'The GitHub search pointer stays still on a phone').toBe(true);

  await scrollToFeatureProgress(page, 0.97);
  await expect.poll(() => page.evaluate(() => {
    const stage = document.querySelector('.FeatureSections__stage');

    return stage ? getComputedStyle(stage).backgroundImage : '';
  })).toContain('linear-gradient');
  await scrollToFeatureProgress(page, 1.035);
  await expect.poll(() => page.evaluate(() => {
    const stage = document.querySelector('.FeatureSections__stage');

    if (!stage) {
      return false;
    }

    const radius = Number(getComputedStyle(stage).borderTopLeftRadius.replace('px', ''));

    return radius > 0 && stage.getBoundingClientRect().width < window.innerWidth;
  }), { message: 'Unified UI narrows and rounds as it scrolls away' }).toBe(true);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'unified-ui-leaving-viewport.png',
  );

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('heading', { name: /^Codegena — OpenAPI and JSON Schema/ })
    .waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expectSurfaceAtBottom(page, '[aria-label="Welcome"] > .Hero__stage');
});

test('iPhone Safari captures the Data Engine with a still text ring', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'dark', {
    testingMode: true,
  });

  const expandedHeight = await page.evaluate(() => window.visualViewport?.height ?? 0);

  await screen.swipe('up', { distance: 150, startX: 12, startY: 275 });
  await expect.poll(() => page.evaluate(() => window.visualViewport?.height ?? 0))
    .toBeGreaterThan(expandedHeight);

  await checkFeatureStop(page, screen, {
    ...dataEngineStop,
    snapshot: 'data-engine.png',
  });
});
