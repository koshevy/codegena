import { expect, test } from '@mobilewright/test';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import {
  dismissLandingNotices,
  openFreshSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';

const portraitNoticeTitle = 'Turn your phone vertically';

test('iPhone Safari fills the landscape screen with the portrait notice', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const { page } = await openFreshSafariLanding(device, request);
  const notice = page.getByRole('heading', { name: portraitNoticeTitle, exact: true });
  const constructionNotice = page.getByRole('alertdialog', {
    name: 'Site under construction',
  });

  await constructionNotice.waitFor({ state: 'visible' });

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
    await expect.poll(() => constructionNotice.isVisible()).toBe(false);
    await attachSafariScreenshot(testInfo, screen, 'Landscape prompt on a first visit');
  }
  finally {
    await device.setOrientation('portrait');
  }

  await notice.waitFor({ state: 'hidden' });
  await constructionNotice.waitFor({ state: 'visible' });
  await dismissLandingNotices(page, screen);
  await page.getByRole('heading', { name: /^Code generation on steroids/ })
    .waitFor({ state: 'visible' });
});

test('iPhone Safari returns to the current section after rotating', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const { page } = await openFreshSafariLanding(device, request);
  const notice = page.getByRole('heading', { name: portraitNoticeTitle, exact: true });
  const section = page.getByText('04 / COMPREHENSIVE DATA ENGINE', { exact: true });

  await dismissLandingNotices(page, screen);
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
    await testInfo.attach('Landscape prompt', {
      body: await screen.screenshot(),
      contentType: 'image/png',
    });
  }
  finally {
    await device.setOrientation('portrait');
  }

  await notice.waitFor({ state: 'hidden' });
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeCloseTo(portraitTop, 0);
  await section.waitFor({ state: 'visible' });
});
