import { expect, test } from '@mobilewright/test';

import {
  attachSafariTab,
  openFreshSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';

test.use({ video: 'on' });

test('iOS Safari first view', async ({ device, request, screen }, testInfo) => {
  const { landingUrl, page: noticePage } = await openFreshSafariLanding(device, request);
  const notice = noticePage.getByRole('alertdialog', { name: 'Site under construction' });
  const acknowledgment = screen.getByRole('button', { name: /^got it$/i });

  await expect.poll(() => notice.isVisible()).toBe(true);
  await expect.poll(() => noticePage.evaluate(() => {
    const scrim = document.querySelector(
      '.MuiModal-root:has([aria-label="Site under construction"]) .MuiBackdrop-root',
    );
    const viewport = window.visualViewport;

    if (!scrim || !viewport) {
      return false;
    }

    const visibleBottom = viewport.offsetTop + viewport.height;
    const hit = document.elementFromPoint(viewport.width / 2, visibleBottom - 1);

    return scrim.getBoundingClientRect().bottom >= visibleBottom + 32 && hit === scrim;
  }), { message: 'The construction backdrop extends behind the Safari toolbar' })
    .toBe(true);
  await testInfo.attach('Site under construction', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  await acknowledgment.tap();
  await acknowledgment.waitFor({ state: 'hidden' });

  const page = await attachSafariTab(device, landingUrl);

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

  await testInfo.attach('Cookie controls', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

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
  }), { message: 'The hero buttons share a row with equal horizontal spacing' })
    .toBe(true);
  await testInfo.attach('Hero actions after dismissing cookies', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  await page.evaluate(() => window.scrollTo({ top: 210, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => {
    const lines = document.querySelectorAll('.HeroIntro__copyFade > span');

    return [...lines].map((line) => Number(getComputedStyle(line).opacity));
  }), { message: 'Both complete paragraphs cross-fade at the midpoint' })
    .toEqual([0.5, 0.5]);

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

  await testInfo.attach('Feature story with Safari toolbar', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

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
  await featurePage.getByRole('dialog', { name: 'code example: activity/api-request.ts' })
    .waitFor({ state: 'visible' });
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

  await testInfo.attach('Expanded code peel', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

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

  await testInfo.attach('Array minimum scalar with Safari toolbar', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  const laterPeels = [
    {
      progress: 0.32,
      name: 'Expand CLI terminal',
      frame: '.TerminalImitator__window',
      capture: 'CLI terminal with Safari toolbar',
    },
    {
      progress: 0.52,
      name: 'Expand foldering example oas3-onepassword-connect.json',
      frame: '.SlideWindow__window',
      capture: 'Foldering preview with Safari toolbar',
    },
  ];

  for (const { progress, name, frame, capture } of laterPeels) {
    await scrollToFeatureProgress(featurePage, progress);
    await featurePage.getByRole('button', { name }).waitFor({ state: 'visible' });
    await expect.poll(() => featurePage.evaluate((selector) => {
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
    }, frame), {
      message: 'The preview reaches behind Safari’s toolbar',
    }).toBe(true);

    await testInfo.attach(capture, {
      body: await screen.screenshot(),
      contentType: 'image/png',
    });
  }

  await scrollToFeatureProgress(featurePage, 0.94);
  await featurePage.getByRole('button', {
    name: /Edge case for GitHub/i,
  }).waitFor({ state: 'visible' });

  const compactHeight = await featurePage.evaluate(() => (
    window.visualViewport?.height ?? 0
  ));

  await testInfo.attach('Playground with compact Safari toolbar', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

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

  await testInfo.attach('Playground with expanded Safari toolbar', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });
});
