import { expect, test } from '@mobilewright/test';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding, scrollToFeatureProgress } from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';

test.use({ video: 'on' });

test('iPhone Safari reaches and immediately scrolls back from the site footer', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const footerHomeIsOnScreen = (): Promise<boolean> => page.evaluate(() => {
    const link = document.querySelector(
      'footer[aria-label="Site footer"] a[aria-label="Codegena home"]',
    );

    if (!link) {
      return false;
    }

    const { left, top, width, height } = link.getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);

    return link.contains(hit);
  });
  const readScrollTop = (): Promise<number> => page.evaluate(() => window.scrollY);

  await scrollToFeatureProgress(page, 0.86);
  await page.getByText('05 / IDE PLUGINS', { exact: true }).waitFor({ state: 'visible' });

  const blob = page.getByRole('progressbar', { name: 'Current feature scroll progress' });

  await blob.waitFor({ state: 'visible' });
  await page.getByRole('contentinfo', { name: 'Site footer' })
    .waitFor({ state: 'attached' });

  const remainingDocument = await page.evaluate(() => {
    const footer = document.querySelector('footer[aria-label="Site footer"]');
    const documentHeight = document.scrollingElement?.scrollHeight ?? 0;

    const footerBottom = (footer?.getBoundingClientRect().bottom ?? 0) + window.scrollY;

    return documentHeight - footerBottom;
  });

  expect(remainingDocument, 'There is no empty scroll area after the footer')
    .toBeLessThanOrEqual(2);

  const scrollUpdate = 'landing-footer-scroll';
  const maxScrollPause = 5000;

  await page.evaluate((mark) => {
    performance.mark(mark);
    window.addEventListener('scroll', () => performance.mark(mark), { passive: true });
  }, scrollUpdate);

  // Cross the Unified UI reveal and the handoff to the ideology section with touch.
  for (let swipe = 0; swipe < 8; swipe += 1) {
    await screen.swipe('up', { distance: 540, duration: 230, startX: 40, startY: 710 });
  }

  await expect.poll(footerHomeIsOnScreen).toBe(true);

  const longestScrollPause = await page.evaluate((mark) => {
    const updates = performance.getEntriesByName(mark).map(({ startTime }) => startTime);

    return Math.max(0, ...updates.slice(1).map((time, index) => time - updates[index]));
  }, scrollUpdate);

  expect(longestScrollPause, 'Scroll updates continue through the footer handoff')
    .toBeLessThan(maxScrollPause);

  const bottom = await readScrollTop();
  const reverseStarted = performance.now();

  await screen.swipe('down', { distance: 470, duration: 320, startX: 38, startY: 220 });
  await expect.poll(readScrollTop, { timeout: 3000 }).toBeLessThan(bottom - 80);

  const reverseDuration = performance.now() - reverseStarted;

  expect(reverseDuration, 'The reverse swipe responds without stalling')
    .toBeLessThan(maxScrollPause);

  await expect.poll(() => page.evaluate(() => {
    const coveredStage = document.querySelector('[data-unified-ui-covered="true"]');
    const progress = coveredStage?.querySelector('[role="progressbar"]');

    if (!progress) {
      return false;
    }

    const { transform, willChange } = getComputedStyle(progress);

    return transform === 'none' && willChange === 'auto';
  }), { message: 'The covered stage releases the enlarged blob layer' }).toBe(true);
  await blob.waitFor({ state: 'visible' });

  const previousOverflowAnchor = await page.evaluate(() => {
    const { style } = document.documentElement;
    const value = style.getPropertyValue('overflow-anchor');
    const priority = style.getPropertyPriority('overflow-anchor');

    style.setProperty('overflow-anchor', 'none', 'important');

    return { value, priority };
  });

  let screenshot: Buffer;

  try {
    const captureScrollTop = await page.evaluate(() => {
      const headings = document.querySelectorAll('.Infographics__capabilities h3');
      const heading = [...headings].find((element) => element.textContent === 'Generate');

      if (!heading) {
        throw new Error('The Generate heading is missing.');
      }

      const viewportTop = 228;
      const documentTop = window.scrollY + heading.getBoundingClientRect().top;
      const top = Math.round(documentTop - viewportTop);

      window.scrollTo({ top, behavior: 'instant' });

      return top;
    });

    await expect.poll(readScrollTop).toBe(captureScrollTop);
    screenshot = await screen.screenshot();
    expect(await readScrollTop()).toBe(captureScrollTop);
  }
  finally {
    await page.evaluate(({ value, priority }) => {
      document.documentElement.style.setProperty('overflow-anchor', value, priority);
    }, previousOverflowAnchor);
  }

  playwrightExpect(await withScreenShotMasks(screenshot, screen, page))
    .toMatchSnapshot('landing-after-reversing-from-footer.png');

  await scrollToFeatureProgress(page, 0.86);
  await page.getByText('05 / IDE PLUGINS', { exact: true }).waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => {
    const progress = document.querySelector<HTMLElement>(
      '[aria-label="Current feature scroll progress"]',
    );

    return progress?.offsetWidth ?? 0;
  })).toBeGreaterThan(1);
});
