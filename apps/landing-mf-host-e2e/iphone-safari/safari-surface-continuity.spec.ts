import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import {
  expectFeatureProgress,
  holdPreloaderSymbol,
  openReturningSafariLanding,
  scrollToFeatureProgress,
  waitForUnifiedUiHeading,
} from './landing-safari';
import {
  captureSafariFrame,
  sampleSafariChrome,
  tapHeroPlayground,
} from './safari-native-surface';
import {
  createPlaygroundClickCueMask,
  withScreenShotMasks,
} from './with-screenshot-masks';

async function swipeAndWaitForScrollEnd(
  page: Page,
  screen: Screen,
  direction: 'up' | 'down',
  options: Parameters<Screen['swipe']>[1],
): Promise<void> {
  await page.evaluate(() => {
    const { dataset } = document.documentElement;

    delete dataset['safariScrollEnded'];
    document.addEventListener('scrollend', () => {
      dataset['safariScrollEnded'] = 'true';
    }, { once: true });
  });

  await screen.swipe(direction, options);

  await expect.poll(() => page.evaluate(() => (
    document.documentElement.dataset['safariScrollEnded']
  )), { message: 'Safari finishes scrolling after the swipe' }).toBe('true');
}

test('Safari carries the landing background through Unified UI and Ideology', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const headingTop = (): Promise<number> => page.evaluate(() => (
    document.querySelector('#ideology')?.getBoundingClientRect().top ?? Infinity
  ));

  const progress = 16.8 / 17;

  await scrollToFeatureProgress(page, progress);
  await expect.poll(headingTop).toBeGreaterThan(800);

  await waitForUnifiedUiHeading(page);
  await expectFeatureProgress(page, progress);

  const initialHeadingTop = await headingTop();
  const unified = await captureSafariFrame(page, screen);

  const cueMask = createPlaygroundClickCueMask({ left: 1098, top: 1931, bottom: 2037 });

  playwrightExpect(
    await withScreenShotMasks(unified.body, screen, page, [cueMask]),
  ).toMatchSnapshot('unified-ui-on-entry.png');

  await swipeAndWaitForScrollEnd(page, screen, 'up', {
    distance: 620, duration: 520, startX: 45, startY: 725,
  });
  await swipeAndWaitForScrollEnd(page, screen, 'up', {
    distance: 180, duration: 440, startX: 45, startY: 535,
  });
  await expect.poll(headingTop).toBeLessThan(140);

  const previousOverflowAnchor = await page.evaluate(() => {
    const { style } = document.documentElement;
    const value = style.getPropertyValue('overflow-anchor');
    const priority = style.getPropertyPriority('overflow-anchor');

    style.setProperty('overflow-anchor', 'none', 'important');

    return { value, priority };
  });

  let ideology: Awaited<ReturnType<typeof captureSafariFrame>>;

  try {
    // Keep the Ideology headline away from the background samples.
    const ideologyScrollTop = await page.evaluate(() => {
      const section = document.querySelector('#ideology');

      if (!section) {
        throw new Error('The Ideology section is missing.');
      }

      const documentTop = window.scrollY + section.getBoundingClientRect().top;
      const top = Math.round(documentTop - 96);

      window.scrollTo({ top, behavior: 'instant' });

      return top;
    });

    await expect.poll(() => page.evaluate(() => window.scrollY))
      .toBe(ideologyScrollTop);

    ideology = await captureSafariFrame(page, screen);

    expect(await page.evaluate(() => window.scrollY)).toBe(ideologyScrollTop);
  }
  finally {
    await page.evaluate(({ value, priority }) => {
      document.documentElement.style.setProperty('overflow-anchor', value, priority);
    }, previousOverflowAnchor);
  }

  playwrightExpect(
    await withScreenShotMasks(ideology.body, screen, page),
  ).toMatchSnapshot(
    'ideology-under-status-bar.png',
  );

  // Return with native swipes and account for Safari's variable swipe distance.
  for (let gesture = 0; gesture < 5; gesture += 1) {
    const top = await headingTop();
    const difference = initialHeadingTop - top;

    if (Math.abs(difference) < 70) {
      break;
    }

    const direction = difference > 0 ? 'down' : 'up';
    const absoluteDistance = Math.abs(difference);
    const distance = Math.min(620, Math.max(75, absoluteDistance));

    await swipeAndWaitForScrollEnd(page, screen, direction, {
      distance,
      duration: 700,
      startX: 45,
      startY: direction === 'down' ? 170 : 695,
    });
  }
  await expect.poll(async () => {
    const top = await headingTop();

    return Math.abs(initialHeadingTop - top);
  }).toBeLessThan(110);
  await expect.poll(() => page.evaluate(() => (
    document.querySelector<HTMLElement>('.FeatureSections__stage')
      ?.dataset['unifiedUiCovered']
  ))).toBe('true');

  await scrollToFeatureProgress(page, progress);
  await waitForUnifiedUiHeading(page);
  await expectFeatureProgress(page, progress);

  const backToUnified = await captureSafariFrame(page, screen);

  playwrightExpect(
    await withScreenShotMasks(backToUnified.body, screen, page, [
      cueMask,
      // Native signal, Wi-Fi, and battery indicators with 4 px padding.
      {
        left: 860,
        top: 73,
        input: { create: { width: 244, height: 49, channels: 4, background: '#000000' } },
      },
    ]),
  ).toMatchSnapshot(
    'unified-ui-on-return.png',
  );

  for (const frame of [unified, backToUnified]) {
    const chrome = await sampleSafariChrome(page, frame);

    expect(chrome.topSeam).toBeLessThan(14);
    expect(chrome.topContrast).toBeGreaterThan(12);
  }

  const ideologyChrome = await sampleSafariChrome(page, ideology);

  expect(ideologyChrome.topSeam).toBeLessThan(14);
  expect(ideologyChrome.topContrast).toBeGreaterThan(5);
});

test('Safari paints the menu behind the status bar after a short scroll', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);

  await page.evaluate(() => window.scrollTo({ top: 60, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(60);
  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();

  const docs = page.getByRole('link', { name: 'Docs', exact: true });

  await docs.waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => {
    const region = document.querySelector('[aria-label="Navigation overlay"]');

    return Math.abs(region?.getBoundingClientRect().left ?? Infinity);
  })).toBeLessThan(25);

  const menu = await captureSafariFrame(page, screen, 'Close navigation menu');

  playwrightExpect(await withScreenShotMasks(menu.body, screen, page)).toMatchSnapshot(
    'landing-drawer-behind-status-bar.png',
  );

  const chrome = await sampleSafariChrome(page, menu);

  expect(chrome.topSeam).toBeLessThan(5);
  expect(chrome.topContrast).toBeLessThan(5);
});

interface PendingPosition {
  cancelTop: number;
  scrollTop: number;
  statusTop: number;
}

for (const scrollTop of [0, 250]) {
  const entry = scrollTop === 0 ? 'at the top of the hero' : 'after scrolling the hero';
  const afterDownSymbol = scrollTop === 0 ? 'C' : 'O';

  test(`Safari keeps Playground conversion full-screen and stationary ${entry}`, async ({
    device, request, screen,
  }) => {
    const page = await openReturningSafariLanding(device, request);

    await page.evaluate((top) => {
      const networkFetch = window.fetch.bind(window);

      const converted = new Promise<void>((resolve) => {
        const release = (): void => resolve();

        window.addEventListener('release-hero-conversion', release, { once: true });
      });

      window.fetch = async (input, init) => {
        if (input === '/api/specification' && init?.method === 'POST') {
          await converted;
        }

        return networkFetch(input, init);
      };

      window.scrollTo({ top, behavior: 'instant' });
    }, scrollTop);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollTop);

    const status = page.getByRole('status', { name: 'Specification is converting' });

    try {
      await tapHeroPlayground(page, screen);
      await status.waitFor({ state: 'visible' });

      const readPosition = (): Promise<PendingPosition> => page.evaluate(() => {
        const viewport = window.visualViewport;
        const surface = document.querySelector('[data-playground-pending]');
        const message = surface?.querySelector('[role="status"] p');
        const cancel = surface?.querySelector('button');

        if (!surface || !message || !cancel || !viewport) {
          throw new Error('The Playground conversion controls are missing.');
        }

        return {
          cancelTop: cancel.getBoundingClientRect().top - viewport.offsetTop,
          scrollTop: viewport.pageTop,
          statusTop: message.getBoundingClientRect().top - viewport.offsetTop,
        };
      });

      const captureSurface = async (
        phase: string, symbol: string, caption: string,
      ): Promise<void> => {
        await status.getByText(caption, { exact: true }).waitFor({ state: 'visible' });
        await holdPreloaderSymbol(page, symbol);

        const frame = await captureSafariFrame(page, screen, 'Cancel conversion');

        await page.evaluate(() => {
          const preloader = document.querySelector(
            '[data-playground-pending] svg:has(.CodegenaPreloader__frame)',
          );

          preloader?.getAnimations({ subtree: true }).forEach((animation) => {
            animation.updatePlaybackRate(1);
            animation.play();
          });
        });

        playwrightExpect(
          await withScreenShotMasks(frame.body, screen, page),
        ).toMatchSnapshot(
          `conversion-${scrollTop}-${phase}.png`,
        );

        const chrome = await sampleSafariChrome(page, frame);

        expect.soft(chrome.topSeam).toBeLessThan(5);
        expect.soft(chrome.topContrast).toBeLessThan(5);
        expect.soft(chrome.bottomSeam).toBeLessThan(5);
      };

      const initial = await readPosition();
      const firstCaption = 'Specification conversion has started';

      await captureSurface('initial', 'O', firstCaption);

      // Swipe in the empty area so the route remains pending through both gestures.
      await screen.swipe('up', { distance: 340, duration: 540, startX: 45, startY: 680 });
      expect.soft(await readPosition()).toEqual(initial);
      await captureSurface('after-up-swipe', 'O', firstCaption);

      await screen.swipe('down', {
        distance: 240, duration: 540, startX: 45, startY: 250,
      });
      expect.soft(await readPosition()).toEqual(initial);
      await captureSurface(
        'after-down-swipe',
        afterDownSymbol,
        'Conversion runs entirely in your browser',
      );
    }
    finally {
      await page.evaluate(() => {
        window.dispatchEvent(new Event('release-hero-conversion'));
      });
    }

    await page.getByRole('main', { name: 'Specification playground' })
      .waitFor({ state: 'visible' });
  });
}
