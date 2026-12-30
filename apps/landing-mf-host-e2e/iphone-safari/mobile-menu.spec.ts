import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import {
  dismissCookieNotice,
  openFreshSafariLanding,
  tapSafariPoint,
} from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';
import { withScreenShotMasks } from './with-screenshot-masks';

async function recordDrawerTracking(page: Page): Promise<void> {
  await page.evaluate(() => {
    const paper = document.querySelector<HTMLElement>('.SwipeOverlay__paper');

    if (!paper) {
      throw new Error('The phone navigation panel is missing.');
    }

    let startX = 0;
    let wasOpen = false;

    document.addEventListener('touchstart', (event) => {
      startX = event.touches[0]?.clientX ?? 0;
      wasOpen = !!document.querySelector('[aria-label="Close navigation menu"]');
      paper.dataset['trackingFrames'] = '0';
    }, { passive: true });

    document.addEventListener('touchmove', (event) => {
      const clientX = event.touches[0]?.clientX;

      if (clientX === undefined) {
        return;
      }

      requestAnimationFrame(() => {
        const { left, width } = paper.getBoundingClientRect();
        const expectedLeft = (wasOpen ? 0 : width) + clientX - startX;
        const isBetweenEdges = left > 8 && left < width - 8;

        if (isBetweenEdges && Math.abs(left - expectedLeft) < 2) {
          const frames = Number(paper.dataset['trackingFrames']);

          paper.dataset['trackingFrames'] = String(frames + 1);
        }
      });
    }, { passive: true });
  });
}

async function expectDrawerTrackedTouch(page: Page): Promise<void> {
  const frames = await page.evaluate(() => {
    const paper = document.querySelector<HTMLElement>('.SwipeOverlay__paper');

    return Number(paper?.dataset['trackingFrames']);
  });

  expect(frames, 'The overlay followed the finger at multiple intermediate positions')
    .toBeGreaterThan(1);
}

test('iPhone Safari tracks menu swipes and settles each direction', async ({
  device,
  request,
  screen,
}) => {
  const { page } = await openFreshSafariLanding(device, request);
  const drawer = page.getByRole('navigation', { name: 'Navigation drawer' });
  const { width } = await device.screenSize();
  const edgeX = width - 12;
  const startY = 355;

  await dismissCookieNotice(page, screen);
  await page.locator('.SwipeOverlay__paper').waitFor({ state: 'attached' });
  await recordDrawerTracking(page);

  // A short slow gesture ends on its original half of the screen.
  await screen.swipe('left', { distance: 110, duration: 600, startX: edgeX, startY });
  await expectDrawerTrackedTouch(page);
  await drawer.waitFor({ state: 'hidden' });

  await screen.swipe('left', { distance: 270, duration: 700, startX: edgeX, startY });
  await expectDrawerTrackedTouch(page);
  await drawer.getByRole('link', { name: 'Docs', exact: true })
    .waitFor({ state: 'visible' });
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'drawer-after-opening-swipe.png',
  );

  await screen.swipe('right', { distance: 115, duration: 650, startX: 32, startY });
  await expectDrawerTrackedTouch(page);
  await drawer.waitFor({ state: 'visible' });

  await screen.swipe('right', { distance: 115, duration: 650, startX: 145, startY });
  await expectDrawerTrackedTouch(page);
  await drawer.waitFor({ state: 'hidden' });

  const flickDistance = 135;

  // The last part of the opening flick may arrive only in touchend.
  await page.evaluate((releaseX) => {
    const abortController = new AbortController();
    let lastMoveX: number | undefined;

    window.addEventListener('touchmove', (event) => {
      const moveX = event.touches[0]?.clientX;

      if (moveX === releaseX) {
        event.stopImmediatePropagation();
      }
      else {
        lastMoveX = moveX;
      }
    }, { capture: true, passive: true, signal: abortController.signal });
    window.addEventListener('touchend', (event) => {
      const endX = event.changedTouches[0]?.clientX;
      const hasReleaseMovement = endX !== undefined
        && lastMoveX !== undefined && endX !== lastMoveX;

      document.body.dataset['flickReleaseMovement'] = String(hasReleaseMovement);
      abortController.abort();
    }, { once: true, passive: true });
  }, edgeX - flickDistance);
  await screen.swipe('left', {
    distance: flickDistance, duration: 130, startX: edgeX, startY,
  });

  await expect.poll(() => page.evaluate(() => (
    document.body.dataset['flickReleaseMovement'] === 'true'
  ))).toBe(true);
  await drawer.waitFor({ state: 'visible' });
  await screen.swipe('right', {
    distance: flickDistance, duration: 130, startX: 32, startY,
  });
  await expect.poll(() => drawer.isVisible()).toBe(false);
});

async function tapThemeChoice(
  page: Page,
  screen: Screen,
  choice: ReturnType<Page['getByRole']>,
): Promise<void> {
  const bounds = await choice.boundingBox();

  if (!bounds) {
    throw new Error('The theme choice is outside the menu.');
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  }, 'Close navigation menu');
}

test('iPhone Safari leaves the close button in place beside the menu', async ({
  device,
  request,
  screen,
}) => {
  const { page } = await openFreshSafariLanding(device, request);
  const open = page.getByRole('button', { name: 'Open navigation menu' });
  const close = page.getByRole('button', { name: 'Close navigation menu' });
  const drawer = page.getByRole('navigation', { name: 'Navigation drawer' });
  const docs = drawer.getByRole('link', { name: 'Docs', exact: true });

  await dismissCookieNotice(page, screen);

  const toggleBounds = await open.boundingBox();

  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();
  await docs.waitFor({ state: 'visible' });
  await expect.poll(() => close.boundingBox()).toEqual(toggleBounds);

  await expect.poll(async () => {
    const docsBounds = await docs.boundingBox();

    return {
      sameRow: docsBounds?.y === toggleBounds?.y,
      fitsBesideClose: (docsBounds?.x ?? 0) + (docsBounds?.width ?? 0)
        < (toggleBounds?.x ?? 0),
    };
  }).toMatchObject({ sameRow: true, fitsBesideClose: true });
  expect(await drawer.getByRole('link', { name: 'GitHub', exact: true }).count()).toBe(0);

  const contact = page.getByRole('group', { name: 'Navigation contact' });

  await contact.getByRole('link', { name: 'GitHub', exact: true })
    .waitFor({ state: 'visible' });

  const theme = drawer.getByRole('group', { name: 'Theme', exact: true });

  await theme.waitFor({ state: 'visible' });

  const themeHeading = drawer.getByRole('heading', { name: 'Theme', exact: true });

  expect(await themeHeading.count()).toBe(0);

  for (const name of ['Dark', 'Light', 'System']) {
    const button = theme.getByRole('button', { name, exact: true });

    await expect.poll(() => button.textContent()).toBe('');
  }

  for (const name of ['Light', 'System', 'Dark']) {
    const button = theme.getByRole('button', { name, exact: true });

    await tapThemeChoice(page, screen, button);
    await expect.poll(() => button.getAttribute('aria-pressed')).toBe('true');

    const frame = await captureSafariFrame(page, screen, 'Close navigation menu');

    playwrightExpect(await withScreenShotMasks(frame.body, screen, page)).toMatchSnapshot(
      `navigation-overlay-${name.toLowerCase()}.png`,
    );

    const chrome = await sampleSafariChrome(page, frame);

    expect(chrome.topSeam, `The ${name} menu paints behind the status bar`)
      .toBeLessThan(5);
    expect(chrome.bottomSeam, `The ${name} menu paints behind the address bar`)
      .toBeLessThan(5);
  }
});
