import { expect, test } from '@mobilewright/test';
import assert from 'node:assert/strict';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import { openFreshSafariLanding } from './landing-safari';
import { captureSafariFrame, sampleSafariChrome } from './safari-native-surface';

interface SwipeMeasurements {
  frames: number;
  scroll: number;
  banner: number;
  hero: number;
  exposed: boolean;
}

test('first-visit disclaimer locks the landing during native swipes', async ({
  device, request, screen,
}, testInfo) => {
  const { page } = await openFreshSafariLanding(device, request);
  const notice = page.getByRole('alertdialog', { name: 'Site under construction' });

  await notice.waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollHeight > 2 * window.innerHeight
  ))).toBe(true);
  await attachSafariScreenshot(testInfo, screen, 'Disclaimer before scrolling');

  // Observe every rendered frame, including rubber-banding that settles before release.
  await page.evaluate(() => {
    const viewport = window.visualViewport;
    const banner = document.querySelector('[aria-label="Site under construction"]');
    const modal = banner?.closest('.MuiModal-root');
    const backdrop = modal?.querySelector('.MuiBackdrop-root');
    const hero = document.querySelector('[aria-label="Welcome"]');

    if (!viewport || !banner || !backdrop || !hero) {
      throw new Error('The first-visit landing or disclaimer is missing');
    }

    const origin = window.scrollY;
    const bannerTop = banner.getBoundingClientRect().top - viewport.offsetTop;
    const heroTop = hero.getBoundingClientRect().top - viewport.offsetTop;
    const sample = { frames: 0, scroll: 0, banner: 0, hero: 0, exposed: false };

    const record = (): void => {
      const top = viewport.offsetTop;
      const bottom = top + viewport.height;
      const hit = document.elementFromPoint(viewport.width / 2, bottom - 1);

      sample.frames++;
      sample.scroll = Math.max(sample.scroll, Math.abs(window.scrollY - origin));
      sample.banner = Math.max(sample.banner,
        Math.abs(banner.getBoundingClientRect().top - top - bannerTop));
      sample.hero = Math.max(sample.hero,
        Math.abs(hero.getBoundingClientRect().top - top - heroTop));
      sample.exposed ||= hit !== backdrop
        || backdrop.getBoundingClientRect().bottom < bottom;
      if (banner.isConnected) {
        requestAnimationFrame(record);
      }
    };

    Object.assign(window, { disclaimerFrames: sample });
    requestAnimationFrame(record);
  });

  const swipe = { distance: 270, duration: 540, startX: 188, startY: 620 };

  await screen.swipe('up', swipe);
  await screen.swipe('up', swipe);

  const button = { name: /^got it$/i };
  const frame = await captureSafariFrame(page, screen, {
    native: screen.getByRole('button', button),
    web: notice.getByRole('button', button),
  });

  await testInfo.attach('Disclaimer after swiping to scroll down', {
    body: frame.body,
    contentType: 'image/png',
  });

  const chrome = await sampleSafariChrome(page, frame);

  await screen.swipe('down', { ...swipe, startY: 260 });

  const frames = await page.evaluate(() => (
    (window as Window & { disclaimerFrames?: SwipeMeasurements }).disclaimerFrames
  ));

  assert(frames, 'Missing first-visit swipe measurements');
  await testInfo.attach('Swipe measurements', {
    body: JSON.stringify({
      ...frames, topSeam: chrome.topSeam, bottomSeam: chrome.bottomSeam,
    }),
    contentType: 'application/json',
  });
  expect(frames.frames).toBeGreaterThan(2);
  expect(frames.scroll, 'Landing scroll displacement during the swipes')
    .toBeLessThanOrEqual(1);
  expect(frames.hero, 'Hero movement behind the backdrop')
    .toBeLessThanOrEqual(1);
  expect(frames.banner, 'Notice movement inside the visible viewport')
    .toBeLessThanOrEqual(1);
  expect(frames.exposed, 'The backdrop covers the bottom on every frame').toBe(false);

  expect(chrome.topSeam, 'The banner is continuous across Safari’s status bar edge')
    .toBeLessThan(5);
  expect(chrome.bottomSeam, 'The backdrop is continuous across Safari’s address bar edge')
    .toBeLessThan(5);

  await screen.getByRole('button', button).tap();
  await notice.waitFor({ state: 'hidden' });
  await page.getByRole('region', { name: 'Cookies and privacy' })
    .waitFor({ state: 'visible' });

  const unlockedTop = await page.evaluate(() => window.scrollY);

  await screen.swipe('up', { ...swipe, startY: 400 });
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(unlockedTop + 90);
  await attachSafariScreenshot(testInfo, screen, 'Landing scrolls after acknowledgment');
});
