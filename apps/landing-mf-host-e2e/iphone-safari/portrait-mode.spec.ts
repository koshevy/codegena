import { expect, test } from '@mobilewright/test';
import { expect as playwrightExpect } from 'playwright/test';

import {
  dismissCookieNotice,
  openFreshSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import { type RectMask, withScreenShotMasks } from './with-screenshot-masks';

const portraitNoticeTitle = 'Turn your phone vertically';

const landscapeNavigationBarMask: RectMask = {
  left: 212,
  top: 28,
  input: {
    create: {
      width: 2197,
      height: 136,
      channels: 4,
      background: '#000000',
    },
  },
};

const landscapeTabStripMask: RectMask = {
  left: 180,
  top: 188,
  input: {
    create: {
      width: 2262,
      height: 116,
      channels: 4,
      background: '#191d23',
    },
  },
};

test('iPhone Safari fills the landscape screen with the portrait notice', async ({
  device,
  request,
  screen,
}) => {
  const { page } = await openFreshSafariLanding(device, request);
  const notice = page.getByRole('heading', { name: portraitNoticeTitle, exact: true });
  const cookies = page.getByRole('region', { name: 'Cookies and privacy' });

  await cookies.waitFor({ state: 'visible' });

  try {
    await device.setOrientation('landscape');

    await notice.waitFor({ state: 'visible' });

    const backdrop = page.getByRole('region', { name: portraitNoticeTitle, exact: true });

    const screenWidth = await page.evaluate(() => (
      Math.max(window.screen.width, window.screen.height)
    ));

    await expect.poll(() => backdrop.boundingBox()).toMatchObject({
      x: 0,
      width: screenWidth,
    });
    await expect.poll(() => cookies.isVisible()).toBe(false);
    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page, [
        landscapeNavigationBarMask,
        landscapeTabStripMask,
      ]),
    ).toMatchSnapshot('landscape-first-visit-prompt.png');
  }
  finally {
    await device.setOrientation('portrait');
  }

  await notice.waitFor({ state: 'hidden' });
  await cookies.waitFor({ state: 'visible' });
  await dismissCookieNotice(page, screen);
  await page.getByRole('heading', { name: /^Codegena — OpenAPI and JSON Schema/ })
    .waitFor({ state: 'visible' });
});

test('iPhone Safari returns to the current section after rotating', async ({
  device,
  request,
  screen,
}) => {
  const { page } = await openFreshSafariLanding(device, request);
  const notice = page.getByRole('heading', { name: portraitNoticeTitle, exact: true });
  const section = page.getByText('04 / COMPREHENSIVE DATA ENGINE', { exact: true });

  await dismissCookieNotice(page, screen);
  await screen.swipe('up', { distance: 160, startX: 29, startY: 490 });
  await page.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });
  await scrollToFeatureProgress(page, 0.71);
  await section.waitFor({ state: 'visible' });

  const portraitTop = await page.evaluate(() => window.scrollY);

  expect(portraitTop).toBeGreaterThan(1000);

  try {
    await device.setOrientation('landscape');
    await notice.waitFor({ state: 'visible' });
    // Exercise the browser resetting the document scroll during rotation.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    await screen.getByText(portraitNoticeTitle, { exact: true })
      .waitFor({ state: 'visible' });
    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page),
    ).toMatchSnapshot('landscape-prompt.png');
  }
  finally {
    await device.setOrientation('portrait');
  }

  await notice.waitFor({ state: 'hidden' });
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeCloseTo(portraitTop, 0);
  await section.waitFor({ state: 'visible' });
});
