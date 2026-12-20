import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import {
  attachSafariTab,
  openSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';

interface FeatureStop {
  checkPreviewText?: boolean;
  illustration?: string;
  kicker: string;
  progress: number;
}

const featureStops: readonly FeatureStop[] = [
  { checkPreviewText: true, kicker: '01 / JSON SCHEMA', progress: 0.09 },
  { checkPreviewText: true, kicker: '02 / CLI', progress: 0.46 },
  { checkPreviewText: true, kicker: '03 / FOLDERING', progress: 0.55 },
  {
    illustration: '[data-illustration="search"]',
    kicker: '04 / COMPREHENSIVE DATA ENGINE',
    progress: 0.71,
  },
  {
    illustration: '[data-illustration="ide"]',
    kicker: '05 / IDE PLUGINS',
    progress: 0.83,
  },
  { kicker: '06 / UNIFIED UI', progress: 0.94 },
];

const peels = [
  {
    name: 'code example activity/api-request.ts',
    dialog: 'code example: activity/api-request.ts',
    progress: 0.09,
    viewport: '[role="group"][aria-hidden="false"] pre',
    lastItem: 'code > [data-line]:last-child',
  },
  {
    name: 'CLI terminal',
    dialog: 'CLI terminal output',
    progress: 0.46,
    viewport: '[aria-label="Simulated CLI output"]',
    lastItem: ':scope > div > :last-child',
  },
  {
    name: 'foldering example oas3-onepassword-connect.json',
    dialog: 'foldering example: oas3-onepassword-connect.json',
    progress: 0.55,
    viewport: '.GeneratedFilesList__root',
    lastItem: '[role="tree"] > [role="treeitem"]:last-child',
  },
  {
    name: 'foldering example items/update-subset-attributes/index.ts',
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
): Promise<void> {
  await expect.poll(() => page.evaluate(({ surfaceSelector, overhang }) => {
    const surface = document.querySelector(surfaceSelector);
    const viewport = window.visualViewport;

    if (!surface || !viewport) {
      return false;
    }

    const bottom = viewport.offsetTop + viewport.height;
    const edge = document.elementFromPoint(window.innerWidth / 2, bottom - 1);

    return surface.getBoundingClientRect().bottom >= bottom - 1 + overhang
      && surface.contains(edge);
  }, { surfaceSelector: selector, overhang: behindToolbar }), {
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
}, testInfo) => {
  const { landingUrl, page: startPage } = await openSafariLanding(device, request);

  // Start as a returning visitor so the overlays being measured are deliberate.
  await startPage.evaluate(() => {
    localStorage.setItem('codegena:cookie-consent', 'disableAnalytics');
  });
  await startPage.reload();

  const page = await attachSafariTab(device, landingUrl);
  const blob = page.getByRole('progressbar', { name: 'Current feature scroll progress' });

  await blob.waitFor({ state: 'attached' });
  await page.evaluate(() => {
    const progress = document.querySelector<HTMLElement>(
      '[aria-label="Current feature scroll progress"]',
    );

    progress?.addEventListener('animationend', (event) => {
      progress.dataset['animationDuration'] = String(event.elapsedTime);
    }, { once: true });
  });

  await page.getByRole('heading', { name: /^Code generation on steroids/ })
    .waitFor({ state: 'visible' });
  await expectSurfaceAtBottom(page, '[aria-label="Welcome"]');
  await testInfo.attach('Hero at the expanded toolbar', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  const expandedHeight = await page.evaluate(() => window.visualViewport?.height ?? 0);

  await screen.swipe('up', { distance: 150, startX: 12, startY: 275 });
  await expect.poll(() => page.evaluate(() => window.visualViewport?.height ?? 0))
    .toBeGreaterThan(expandedHeight);

  const compactHeight = await page.evaluate(() => window.visualViewport?.height ?? 0);

  await scrollToFeatureProgress(page, 0.035);

  await expect.poll(async () => {
    const elapsed = await blob.getAttribute('data-animation-duration');

    return Number(elapsed);
  }, { message: 'The CSS blob finishes its short animation' }).toBeGreaterThan(0);

  const duration = await blob.getAttribute('data-animation-duration');

  expect(Number(duration)).toBeLessThan(3);
  expect(await blob.locator('canvas').count()).toBe(0);

  const initialBlobY = await readBlobY(page);

  await screen.swipe('up', { distance: 85, duration: 600, startX: 30, startY: 415 });
  await expect.poll(() => readBlobY(page)).toBeGreaterThan(initialBlobY);

  for (const stop of featureStops) {
    const { illustration, kicker, progress } = stop;

    await scrollToFeatureProgress(page, progress);
    await page.getByText(kicker, { exact: true }).waitFor({ state: 'visible' });
    await expectSurfaceAtBottom(
      page,
      illustration ?? '.FeatureSections__stage',
      illustration ? 32 : 0,
    );
    await testInfo.attach(kicker, {
      body: await captureFeatureSurface(page, screen, stop),
      contentType: 'image/png',
    });
  }

  await page.evaluate(() => document.querySelector('#ideology')?.scrollIntoView());
  await page.getByRole('heading', { name: 'Complexity management' })
    .waitFor({ state: 'visible' });
  await expectSurfaceAtBottom(page, '[aria-labelledby="landing-ideology-heading"]');
  await testInfo.attach('Ideology', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight }));
  await page.getByRole('contentinfo', { name: 'Site footer' })
    .waitFor({ state: 'visible' });
  await expectSurfaceAtBottom(page, '[aria-label="Site footer"]');
  await testInfo.attach('Site footer', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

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
  await testInfo.attach('Navigation footer after scrolling', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });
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
    const chrome = await sampleSafariChrome(page, frame);

    expect(chrome.topSeam, `${peel.name} paints behind Safari’s status bar`)
      .toBeLessThan(14);
    await testInfo.attach(`Expanded ${peel.name}`, {
      body: frame.body,
      contentType: 'image/png',
    });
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
  await attachSafariScreenshot(testInfo, screen, 'Unified UI leaving the viewport');

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('heading', { name: /^Code generation on steroids/ })
    .waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expectSurfaceAtBottom(page, '[aria-label="Welcome"] > .Hero__stage');
});
