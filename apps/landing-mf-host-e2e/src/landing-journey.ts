import { collectBrowserDiagnostics } from '@codegena/util-e2e';
import { type CDPSession, expect, type Locator, type Page } from '@playwright/test';

/**
 * Records browser diagnostics from the first page load onward.
 */
export function observeLandingDiagnostics(page: Page): () => void {
  const messages = collectBrowserDiagnostics(page);

  return () => expect(messages).toEqual([]);
}

export function getInteractiveLandingFeatures(page: Page): Locator {
  const scrollProgress = page.getByRole('progressbar', {
    includeHidden: true,
    name: 'Current feature scroll progress',
  });

  return page.getByRole('region', { name: 'Landing feature sections' }).filter({
    has: scrollProgress,
  });
}

/** Waits for the interactive story to replace the static server preview. */
export async function waitForLandingFeatures(page: Page): Promise<void> {
  await expect(getInteractiveLandingFeatures(page)).toBeAttached();
}

/** Stops at a repeatable point on the user's vertical scroll path. */
export async function scrollLandingTo(page: Page, top: number): Promise<void> {
  await page.getByRole('region', { name: 'Welcome' }).waitFor({ state: 'visible' });

  await waitForLandingFeatures(page);

  await page.evaluate((offset) => {
    window.scrollTo({ top: offset, behavior: 'instant' });
  }, top);

  await expect.poll(async () => page.evaluate((offset) => (
    Math.abs(window.scrollY - offset)
  ), top)).toBeLessThan(2);

  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  }));
}

/** Stops at a chosen point in the second screen's pinned scroll path. */
export async function scrollSecondScreenTo(
  page: Page,
  progress: number,
): Promise<void> {
  const playground = getInteractiveLandingFeatures(page);
  const scrollPoint = await playground.evaluate((element, storyProgress) => {
    const { height, top } = element.getBoundingClientRect();
    const storyTravel = height - window.innerHeight;

    return Math.ceil(window.scrollY + top + storyTravel * storyProgress);
  }, progress);

  await scrollLandingTo(page, scrollPoint);
}

/** Waits for the entrance motion before capturing a scroll phase. */
export async function waitForWelcomeEntrance(page: Page): Promise<void> {
  const heading = page.getByRole('heading', { level: 1 });

  await expect.poll(async () => heading.evaluate((element) => {
    const animatedContent = element.parentElement;

    return animatedContent
      ? getComputedStyle(animatedContent).opacity
      : null;
  })).toBe('1');
}

/**
 * Holds a decorative SVG at a chosen time for repeatable screenshots.
 */
export async function freezeSvgAnimation(
  image: Locator,
  timeSeconds = 0,
): Promise<void> {
  await image.evaluate((element, seconds) => {
    if (!(element instanceof SVGSVGElement)) {
      throw new TypeError('The image must be an SVG element.');
    }

    element.pauseAnimations();
    element.setCurrentTime(seconds);
  }, timeSeconds);
}

/**
 * Waits for the illustration placement before interacting with its content.
 */
export async function waitForPlaygroundIllustration(page: Page): Promise<void> {
  const illustration = page.getByRole('group', {
    name: 'Feature illustration',
  });

  await expect.poll(async () => illustration.evaluate((element) => {
    const transform = new DOMMatrix(getComputedStyle(element).transform);

    return Math.abs(transform.a - 1) < 0.005
      && Math.abs(transform.m41) < 0.5;
  })).toBe(true);
}

/** Waits for the decorative document scrollbar to finish fading. */
export async function waitForLandingScrollbar(
  page: Page,
  isVisible: boolean,
): Promise<void> {
  const opacity = isVisible ? '1' : '0';

  await expect(page.locator('.os-scrollbar-vertical.os-theme-codegena-window'))
    .toHaveCSS('opacity', opacity);
}

/**
 * Waits for the code illustration's entrance to finish before capturing its canvas.
 */
export async function waitForGeneratedCodeIllustration(page: Page): Promise<void> {
  const illustration = page.getByRole('group', {
    name: 'Feature illustration',
  }).filter({
    has: page.getByRole('region', { name: 'Generated TypeScript examples' }),
  });

  await expect(illustration).toHaveCSS('transform', 'none');
}

interface ViewportPoint {
  x: number;
  y: number;
}

async function dispatchTouchSwipe(
  session: CDPSession,
  start: ViewportPoint,
  delta: ViewportPoint,
): Promise<void> {
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [start],
  });

  for (const progress of [0.25, 0.5, 0.75, 1]) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{
        x: start.x + delta.x * progress,
        y: start.y + delta.y * progress,
      }],
    });
  }

  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
}

/** Sends the touch moves that Chromium can omit from synthesized scroll gestures. */
export async function swipeTouch(
  page: Page,
  start: ViewportPoint,
  delta: ViewportPoint,
): Promise<void> {
  const session = await page.context().newCDPSession(page);

  try {
    await dispatchTouchSwipe(session, start, delta);
  }
  finally {
    await session.detach();
  }
}
