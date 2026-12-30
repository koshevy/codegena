import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding } from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';

async function swipeHero(
  page: Page,
  screen: Screen,
): Promise<string | undefined> {
  const initialScroll = await page.evaluate(() => {
    const root = document.documentElement;

    delete root.dataset['firstHeroTouchMove'];
    window.addEventListener('touchmove', (event) => {
      root.dataset['firstHeroTouchMove'] = String(event.cancelable);
    }, { once: true, passive: true });

    return window.scrollY;
  });

  // Stay away from the screen edge reserved for the navigation gesture.
  await screen.swipe('up', { distance: 207, duration: 720, startX: 188, startY: 620 });
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(initialScroll + 90);

  return page.evaluate(() => document.documentElement.dataset['firstHeroTouchMove']);
}

test('Safari scrolls landing natively before and after visiting Playground', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const hero = page.getByRole('region', { name: 'Welcome', exact: true });

  await hero.waitFor({ state: 'visible' });
  expect(await swipeHero(page, screen)).toBe('false');
  await hero.getByRole('link', { name: 'Playground', exact: true }).click();

  const playground = page.getByRole('main', { name: 'Specification playground' });

  await playground.waitFor({ state: 'visible', timeout: 15_000 });
  await screen.getByRole('button', { name: /^Open navigation menu$/ }).tap();
  await screen.getByRole('link', { name: /^Return to landing$/ }).tap();
  await hero.waitFor({ state: 'visible' });
  expect(await swipeHero(page, screen)).toBe('false');
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'landing-scroll-on-return.png',
  );
});
