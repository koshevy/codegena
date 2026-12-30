import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding } from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';

async function observeToggleDuringSwipe(page: Page): Promise<void> {
  await page.evaluate(() => {
    const toggle = document.querySelector<HTMLElement>(
      '[aria-label="Open navigation menu"]',
    );
    const icon = toggle?.querySelector('.Toggle__icon');
    const paper = document.querySelector('.SwipeOverlay__paper');

    if (!toggle || !icon || !paper) {
      throw new Error('The mobile menu is missing.');
    }

    let dragCrossings = 0;
    let releaseCrossings = 0;
    let protectedCrossings = 0;
    let frame = 0;
    const deadline = window.performance.now() + 5000;

    const record = (now: number): void => {
      if (now < deadline) {
        frame = window.requestAnimationFrame(record);
      }

      if (window.getComputedStyle(paper).visibility !== 'visible') {
        return;
      }

      if (toggle.getAttribute('aria-expanded') === 'true') {
        return;
      }

      const docsText = paper.querySelector('a[href="/docs"]')?.lastChild;

      if (!(docsText instanceof Text)) {
        return;
      }

      const range = document.createRange();

      range.selectNodeContents(docsText);

      const label = range.getBoundingClientRect();
      const mark = icon.getBoundingClientRect();
      const isCrossing = label.left < mark.right && label.right > mark.left
        && label.top < mark.bottom && label.bottom > mark.top;

      if (!isCrossing) {
        return;
      }

      const hasSurface = ['', '::before'].some((layer) => {
        const style = window.getComputedStyle(toggle, layer || null);

        return style.visibility === 'visible'
          && style.backgroundImage !== 'none'
          && style.getPropertyValue('backdrop-filter').includes('blur');
      });

      if (paper.closest('[data-dragging]')) {
        dragCrossings += 1;
      }
      else {
        releaseCrossings += 1;
      }

      if (hasSurface) {
        protectedCrossings += 1;
      }
    };

    window.addEventListener('read-menu-swipe-crossings', () => {
      window.cancelAnimationFrame(frame);
      toggle.dataset['menuSwipeDrag'] = String(dragCrossings);
      toggle.dataset['menuSwipeRelease'] = String(releaseCrossings);
      toggle.dataset['menuSwipeProtected'] = String(protectedCrossings);
    }, { once: true });
    frame = window.requestAnimationFrame(record);
  });
}

test.use({ video: 'on' });

test('iPhone Safari shields the menu icon as navigation swipes in at the top', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const paper = page.locator('.SwipeOverlay__paper');
  const drawer = page.getByRole('navigation', { name: 'Navigation drawer' });
  const button = page.getByRole('button', { name: 'Open navigation menu' });
  const { width } = await device.screenSize();
  const swipe = { startX: width - 12, startY: 355, duration: 720 };

  await paper.waitFor({ state: 'attached' });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await observeToggleDuringSwipe(page);

  await screen.swipe('left', { ...swipe, distance: 136 });
  await paper.waitFor({ state: 'hidden' });
  await button.waitFor({ state: 'visible' });

  const result = await page.evaluate(() => {
    const toggle = document.querySelector<HTMLElement>(
      '[aria-label="Open navigation menu"]',
    );

    if (!toggle) {
      throw new Error('The menu toggle did not return after the swipe.');
    }

    window.dispatchEvent(new Event('read-menu-swipe-crossings'));

    return {
      dragCrossings: Number(toggle.dataset['menuSwipeDrag'] ?? 0),
      releaseCrossings: Number(toggle.dataset['menuSwipeRelease'] ?? 0),
      protectedCrossings: Number(toggle.dataset['menuSwipeProtected'] ?? 0),
      background: window.getComputedStyle(toggle).backgroundImage,
      frost: window.getComputedStyle(toggle, '::before').visibility,
      scrollTop: window.scrollY,
    };
  });

  expect(result.dragCrossings, 'Docs crossed behind the icon during the drag')
    .toBeGreaterThan(1);
  expect(result.releaseCrossings, 'Docs continued behind the icon after release')
    .toBeGreaterThan(0);
  expect(result.protectedCrossings, 'Frost covered every overlapping frame')
    .toBe(result.dragCrossings + result.releaseCrossings);
  expect(result.background).toBe('none');
  expect(result.frost).toBe('hidden');
  expect(result.scrollTop).toBe(0);

  await screen.swipe('left', { ...swipe, distance: 268 });
  await drawer.getByRole('link', { name: 'Docs', exact: true })
    .waitFor({ state: 'visible' });
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'menu-after-edge-swipe.png',
  );
});
