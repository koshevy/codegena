import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';
import sharp from 'sharp';

import {
  attachSafariTab,
  expectFeatureProgress,
  openFreshSafariLanding,
  openReturningSafariLanding,
  scrollToFeatureProgress,
  waitForCodePreview,
  waitForUnifiedUiHeading,
} from './landing-safari';
import {
  createPlaygroundClickCueMask,
  type RectMask,
  withScreenShotMasks,
} from './with-screenshot-masks';

const playgroundPreviewProgress = 0.94;

// Covers the animated click cue with 1rem (48 screenshot pixels) of padding.
const playgroundClickCueMask: RectMask = {
  left: 942,
  top: 1819,
  input: {
    create: {
      width: 264,
      height: 287,
      channels: 4,
      background: '#000000',
    },
  },
};

async function scrollToPlaygroundPreview(page: Page): Promise<void> {
  await scrollToFeatureProgress(page, playgroundPreviewProgress);
  await page.getByRole('button', {
    name: /Edge case for GitHub/i,
  }).waitFor({ state: 'visible' });

  await waitForUnifiedUiHeading(page);
}

function readViewportHeight(page: Page): Promise<number> {
  return page.evaluate(() => window.visualViewport?.height ?? 0);
}

async function collapseFeatureToolbar(page: Page, screen: Screen): Promise<number> {
  await scrollToFeatureProgress(page, 0.06);
  await page.getByRole('heading', { name: 'Most detailed JSON Schema support' })
    .waitFor({ state: 'visible' });

  const expandedHeight = await readViewportHeight(page);

  await screen.swipe('up', { distance: 110, startX: 18, startY: 250 });
  await expect.poll(() => readViewportHeight(page)).toBeGreaterThan(expandedHeight);

  return expandedHeight;
}

async function expectPreviewBehindToolbar(
  page: Page,
  frameSelector: string,
): Promise<void> {
  await expect.poll(() => page.evaluate((selector) => {
    const preview = document.querySelector(selector);
    const viewport = window.visualViewport;

    if (!preview || !viewport) {
      return false;
    }

    const { bottom, left, right } = preview.getBoundingClientRect();
    const visibleBottom = viewport.offsetTop + viewport.height;
    const centerX = (left + right) / 2;
    const bottomContent = document.elementFromPoint(centerX, visibleBottom - 1);

    return bottom > visibleBottom && preview.contains(bottomContent);
  }, frameSelector), {
    message: 'The preview reaches behind Safari’s toolbar',
  }).toBe(true);
}

test.use({ video: 'on' });

test('iOS Safari first view', async ({ device, request, screen }) => {
  const { landingUrl, page } = await openFreshSafariLanding(device, request);

  const cookieLayout = (): Promise<boolean> => page.evaluate(() => {
    const actions = document.querySelector('.WeUseCookies__actions');

    const drawer = actions?.closest('[role="region"]');

    if (!actions || !drawer || drawer.getAnimations().length > 0) {
      return false;
    }

    const [accept, disable, leave] = actions.children;

    if (!accept || !disable || !leave) {
      return false;
    }

    const area = actions.getBoundingClientRect();
    const first = accept.getBoundingClientRect();
    const second = disable.getBoundingClientRect();
    const third = leave.getBoundingClientRect();
    const isInFront = (element: Element, rect: DOMRect): boolean => (
      element.contains(document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      ))
    );

    const areAligned = (left: number, right: number): boolean => (
      Math.abs(left - right) < 1
    );

    return accept.textContent?.trim().toLowerCase() === 'accept all'
      && disable.textContent?.trim().toLowerCase() === 'disable analytics'
      && leave.textContent?.trim().toLowerCase() === 'i don\'t trust at all'
      && accept.matches('button')
      && disable.matches('button')
      && leave.matches('a[href]')
      && area.width > 0
      && areAligned(first.left, area.left)
      && areAligned(first.right, area.right)
      && first.bottom <= second.top
      && areAligned(second.top, third.top)
      && areAligned(second.width, third.width)
      && areAligned(second.left, area.left)
      && areAligned(third.right, area.right)
      && second.right < third.left
      && third.bottom <= (window.visualViewport?.height ?? window.innerHeight)
      && isInFront(accept, first)
      && isInFront(disable, second)
      && isInFront(leave, third);
  });

  await page.getByRole('progressbar', { name: 'Loading landing content' })
    .waitFor({ state: 'hidden' });

  await expect.poll(() => page.evaluate(() => {
    const content = document.querySelector('.Hero__content > div');
    const artwork = document.querySelector('.Artwork__logo');

    return document.fonts.status === 'loaded'
      && content !== null
      && artwork !== null
      && getComputedStyle(content).opacity === '1'
      && getComputedStyle(artwork).opacity === '1';
  }), {
    message: 'The hero finishes its entrance before capturing the cookie controls',
  }).toBe(true);

  await expect.poll(cookieLayout, {
    message: 'Cookie actions fit in two rows',
  }).toBe(true);

  const card = page.getByRole('region', { name: 'Cookies and privacy' });

  const cookieBottomClearance = await page.evaluate(() => {
    const actions = document.querySelector('.WeUseCookies__actions');
    const region = actions?.closest('[role="region"]');
    const viewport = window.visualViewport;

    if (!region || !viewport) {
      return -1;
    }

    return viewport.offsetTop + viewport.height - region.getBoundingClientRect().bottom;
  });

  expect(cookieBottomClearance, 'The cookie card clears the native toolbar')
    .toBeGreaterThanOrEqual(16);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

  const firstView = await page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>(
      '[aria-label="Welcome"] > .Hero__stage',
    );

    if (!stage || !window.visualViewport) {
      return null;
    }

    const { top, bottom } = stage.getBoundingClientRect();
    const { offsetTop, height } = window.visualViewport;

    return {
      bottomGap: Math.max(0, offsetTop + height - bottom),
      topGap: Math.max(0, top - offsetTop),
      paddingBottom: getComputedStyle(stage).paddingBottom,
    };
  });

  expect(firstView?.bottomGap, 'The hero reaches the visible bottom')
    .toBeCloseTo(0);
  expect(firstView?.topGap, 'The hero starts at the visible top').toBeCloseTo(0);
  expect(firstView?.paddingBottom, 'The hero has no bottom padding').toBe('0px');

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot('cookie-controls.png');

  await screen.getByRole('button', { name: /^disable analytics$/i }).tap();
  await card.waitFor({ state: 'hidden' });

  await expect.poll(() => page.evaluate(() => {
    const link = document.querySelector('[aria-label="Welcome"] a[href^="/playground/"]');
    const action = link?.nextElementSibling;
    const label = action?.firstChild;

    if (!link || !action || !label) {
      return false;
    }

    const first = link.getBoundingClientRect();
    const second = action.getBoundingClientRect();
    const text = document.createRange();

    text.selectNodeContents(label);

    const gaps = [
      first.left,
      second.left - first.right,
      document.documentElement.clientWidth - second.right,
    ];

    return first.top === second.top
      && text.getClientRects().length === 1
      && Math.abs(first.width - second.width) < 1
      && Math.min(...gaps) >= 8
      && Math.max(...gaps) - Math.min(...gaps) < 1;
  }), {
    message: 'The hero buttons share a row with equal horizontal spacing',
  }).toBe(true);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot('hero-actions-after-dismissing-cookies.png');

  await page.evaluate(() => window.scrollTo({ top: 210, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => {
    const lines = document.querySelectorAll('.HeroIntro__copyFade > span');

    return [...lines].map((line) => Number(getComputedStyle(line).opacity));
  }), {
    message: 'Both complete paragraphs cross-fade at the midpoint',
  }).toEqual([0.5, 0.5]);

  const introHeights = await page.evaluate(async () => {
    const copy = document.querySelector<HTMLElement>('.HeroIntro__copy p');

    if (!copy) {
      return [];
    }

    const heights: number[] = [];

    for (const top of [110, 160, 210, 260, 310]) {
      window.scrollTo({ top, behavior: 'instant' });
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      heights.push(copy.offsetHeight);
    }

    return heights;
  });

  const distinctHeights = new Set(introHeights);

  expect(Math.min(...introHeights)).toBeGreaterThan(0);
  expect(distinctHeights.size, 'The hero copy keeps its height during the fade')
    .toBe(1);

  await page.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });

  for (const [scrollTop, overlapsViewport] of [
    [740, false],
    [790, false],
    [890, true],
    [790, false],
    [740, false],
  ] as const) {
    await page.evaluate(
      (top) => window.scrollTo({ top, behavior: 'instant' }),
      scrollTop,
    );

    await expect.poll(() => page.evaluate(() => {
      const story = document.querySelector('[aria-label="Landing feature sections"]');
      const stage = story?.querySelector('.FeatureSections__stage');
      const viewport = window.visualViewport;

      if (!story || !stage || !viewport) {
        return null;
      }

      const stageTop = stage.getBoundingClientRect().top;

      return [
        window.scrollY,
        stageTop - story.getBoundingClientRect().top,
        stageTop < viewport.offsetTop + viewport.height,
      ];
    }), {
      message: 'The JSON Schema boundary enters with the page in both directions',
    }).toEqual([scrollTop, 0, overlapsViewport]);
  }

  await scrollToFeatureProgress(page, 0.06);

  await page.getByRole('heading', { name: 'Most detailed JSON Schema support' })
    .waitFor({ state: 'visible' });

  const expandedViewportHeight = await page.evaluate(() => (
    window.visualViewport?.height ?? 0
  ));

  // Scroll from outside the code editor to collapse Safari's floating toolbar.
  await screen.swipe('up', { distance: 110, startX: 18, startY: 250 });

  const featurePage = await attachSafariTab(device, landingUrl);

  await expect.poll(() => featurePage.evaluate(() => (
    window.visualViewport?.height ?? 0
  ))).toBeGreaterThan(expandedViewportHeight);

  await expect.poll(() => featurePage.evaluate(() => {
    const stage = document.querySelector('.FeatureSections__stage');
    const viewport = window.visualViewport;

    if (!stage || !viewport) {
      return false;
    }

    const { top, bottom } = stage.getBoundingClientRect();

    return top <= viewport.offsetTop + 1
      && bottom >= viewport.offsetTop + viewport.height;
  }), {
    message: 'The feature surface covers the viewport with the toolbar collapsed',
  }).toBe(true);

  const featureStoryProgress = 0.1174141;

  await scrollToFeatureProgress(featurePage, featureStoryProgress);
  await waitForCodePreview(featurePage, 'activity/api-request.ts');
  await expectFeatureProgress(featurePage, featureStoryProgress);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, featurePage),
  ).toMatchSnapshot('feature-story-with-toolbar.png');

  const measurePreview = (): Promise<{ top: number; bottom: number } | null> => (
    featurePage.evaluate(() => {
      const preview = document.querySelector('.SlideWindow__window')?.parentElement;

      if (!preview) {
        return null;
      }

      const { top, bottom } = preview.getBoundingClientRect();

      return { top: Math.round(top), bottom: Math.round(bottom) };
    })
  );

  await scrollToFeatureProgress(featurePage, 0.09);
  await featurePage.getByRole('button', {
    name: 'Expand code example activity/api-request.ts',
  }).click();

  const expandedCode = featurePage.getByRole('dialog', {
    name: 'code example: activity/api-request.ts',
  });

  await expandedCode.waitFor({ state: 'visible' });

  await expect.poll(() => featurePage.evaluate(() => {
    const editor = document.querySelector('[role="dialog"] .SlideWindow__viewport');
    const viewport = window.visualViewport;

    if (!editor || !viewport) {
      return false;
    }

    return editor.getBoundingClientRect().bottom > viewport.offsetTop + viewport.height;
  }), {
    message: 'Expanded code continues behind Safari’s toolbar',
  }).toBe(true);

  await featurePage.locator(
    '[data-peel-drawer] [role="dialog"][data-transition-state="entered"]',
  ).waitFor({ state: 'visible' });

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, featurePage),
  ).toMatchSnapshot('expanded-code-peel.png');

  await expect.poll(() => featurePage.evaluate(() => {
    const editor = document.querySelector(
      '[role="dialog"] [role="group"][aria-hidden="false"] pre',
    );
    const lastLine = editor?.querySelector('[data-line]:last-child');
    const viewport = window.visualViewport;

    if (!editor || !lastLine || !viewport) {
      return false;
    }

    editor.scrollTop = editor.scrollHeight;

    const line = lastLine.getBoundingClientRect();
    const visibleBottom = viewport.offsetTop + viewport.height;

    return editor.scrollTop > 0
      && line.top >= editor.getBoundingClientRect().top
      && line.bottom <= visibleBottom;
  }), {
    message: 'The final line can scroll above the Safari toolbar',
  }).toBe(true);

  await featurePage.getByRole('button', {
    name: 'Collapse code example activity/api-request.ts',
  }).click();
  await featurePage.getByRole('button', {
    name: 'Expand code example activity/api-request.ts',
  }).waitFor({ state: 'visible' });

  const earlierPreview = await measurePreview();

  expect(earlierPreview).not.toBeNull();
  await scrollToFeatureProgress(featurePage, 0.207);
  await featurePage.getByRole('button', {
    name: 'Expand code example array-min-scalar.ts',
  }).waitFor({ state: 'visible' });
  await expect.poll(() => featurePage.evaluate(() => {
    const viewport = document.querySelector('.SlideWindow__viewport');
    const slide = viewport?.querySelector(
      '[aria-label="Example 4/4: array-min-scalar.ts"]',
    );

    if (!slide || !viewport) {
      return Infinity;
    }

    const slideTop = slide.getBoundingClientRect().top;
    const viewportTop = viewport.getBoundingClientRect().top;

    return Math.abs(slideTop - viewportTop);
  })).toBeLessThanOrEqual(1);

  await expect.poll(measurePreview, {
    message: 'The shorter last caption keeps the code preview in the same position',
  }).toEqual(earlierPreview);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, featurePage),
  ).toMatchSnapshot('array-minimum-scalar.png');

  const folderingPreviewProgress = 0.52;

  await scrollToFeatureProgress(featurePage, folderingPreviewProgress);
  await featurePage.getByRole('button', {
    name: 'Expand foldering example oas3-onepassword-connect.json',
  }).waitFor({ state: 'visible' });
  await expectPreviewBehindToolbar(featurePage, '.SlideWindow__window');
  await expect.poll(() => featurePage.evaluate(() => {
    const heading = document.querySelector(
      '.FeatureSections__stage .FeatureTraits__heading',
    );
    const traits = heading?.parentElement;

    if (!traits || !heading?.textContent?.includes('Files organised')) {
      return false;
    }

    const { opacity, transform } = getComputedStyle(traits);

    return opacity === '1' && transform === 'none';
  }), { message: 'The Foldering heading has finished entering' }).toBe(true);
  await expectFeatureProgress(featurePage, folderingPreviewProgress);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, featurePage),
  ).toMatchSnapshot('foldering-preview-with-toolbar.png');

  await scrollToPlaygroundPreview(featurePage);

  const compactHeight = await featurePage.evaluate(() => (
    window.visualViewport?.height ?? 0
  ));

  await screen.swipe('down', { distance: 150, startX: 12, startY: 280 });

  const reversePage = await attachSafariTab(device, landingUrl);

  await expect.poll(() => reversePage.evaluate(() => window.visualViewport?.height ?? 0))
    .toBeLessThan(compactHeight);

  await expect.poll(() => reversePage.evaluate(() => {
    const stage = document.querySelector('.FeatureSections__stage');

    if (!stage) {
      return Infinity;
    }

    return Math.abs(stage.getBoundingClientRect().top + stage.clientTop);
  }), {
    message: 'The feature stage content stays pinned as the toolbar returns',
  }).toBeLessThanOrEqual(1);

  await expect.poll(() => readViewportHeight(reversePage))
    .toBeCloseTo(expandedViewportHeight, 0);

  await scrollToPlaygroundPreview(reversePage);

  await expectFeatureProgress(reversePage, playgroundPreviewProgress);

  await expect.poll(() => readViewportHeight(reversePage))
    .toBeCloseTo(expandedViewportHeight, 0);

  const screenshot = await screen.screenshot();
  const { width: imageWidth } = await sharp(screenshot).metadata();
  const cueMask = createPlaygroundClickCueMask({ left: 1106, top: 1984, bottom: 2089 });

  const masks: readonly RectMask[] = [
    cueMask,
    {
      left: 816,
      top: 57,
      input: { create: { width: 330, height: 87, channels: 4, background: '#000000' } },
    },
    {
      left: 0,
      top: 1157,
      input: {
        create: { width: imageWidth, height: 64, channels: 4, background: '#000000' },
      },
    },
    {
      left: 0,
      top: 1463,
      input: {
        create: { width: imageWidth, height: 35, channels: 4, background: '#000000' },
      },
    },
  ];

  playwrightExpect(
    await withScreenShotMasks(screenshot, screen, reversePage, masks),
  ).toMatchSnapshot('playground-with-expanded-toolbar.png');
});

test('iPhone Safari shows the Playground with the compact toolbar', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const expandedHeight = await collapseFeatureToolbar(page, screen);

  await scrollToPlaygroundPreview(page);
  await expect.poll(() => readViewportHeight(page)).toBeGreaterThan(expandedHeight);

  const screenshot = await screen.screenshot();

  playwrightExpect(
    await withScreenShotMasks(screenshot, screen, page, [playgroundClickCueMask]),
  ).toMatchSnapshot('playground-with-compact-toolbar.png');
});

test('iPhone Safari shows the CLI terminal with the compact toolbar', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const expandedHeight = await collapseFeatureToolbar(page, screen);

  await scrollToFeatureProgress(page, 0.32);
  await page.locator('[data-blob-covering][style*="opacity: 1;"]')
    .getByText('02 / CLI', { exact: true })
    .waitFor({ state: 'visible' });
  await page.getByRole('region', { name: 'Simulated CLI output' })
    .waitFor({ state: 'visible' });
  await expect.poll(() => readViewportHeight(page)).toBeGreaterThan(expandedHeight);
  await expectPreviewBehindToolbar(page, '.TerminalImitator__window');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await scrollToFeatureProgress(page, 0.32);
  await expectFeatureProgress(page, 0.32);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot('cli-terminal-with-toolbar.png');
});
