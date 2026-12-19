import { expect, test } from '@mobilewright/test';

import { openReturningSafariLanding, scrollToFeatureProgress } from './landing-safari';
import {
  captureSafariFrame,
  sampleSafariChrome,
  tapHeroPlayground,
} from './safari-native-surface';

test('Safari carries the landing background through Unified UI and Ideology', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);
  const headingTop = (): Promise<number> => page.evaluate(() => (
    document.querySelector('#ideology')?.getBoundingClientRect().top ?? Infinity
  ));

  await scrollToFeatureProgress(page, 16.8 / 17);
  await expect.poll(headingTop).toBeGreaterThan(800);

  const initialHeadingTop = await headingTop();
  const unified = await captureSafariFrame(page, screen);

  await screen.swipe('up', { distance: 620, duration: 520, startX: 45, startY: 725 });
  await screen.swipe('up', { distance: 180, duration: 440, startX: 45, startY: 535 });
  await expect.poll(headingTop).toBeLessThan(140);

  // Keep the moving headline away from the background samples after the swipes.
  const ideologyHeadingTop = 96;
  const headingOffset = await headingTop();

  await page.evaluate((offset) => {
    window.scrollBy({ top: offset, behavior: 'instant' });
  }, headingOffset - ideologyHeadingTop);
  await expect.poll(async () => Math.abs(await headingTop() - ideologyHeadingTop))
    .toBeLessThanOrEqual(1);

  const ideology = await captureSafariFrame(page, screen);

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

    await screen.swipe(direction, {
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

  const backToUnified = await captureSafariFrame(page, screen);
  const frames = [
    ['01 - Unified UI on entry', unified],
    ['02 - Ideology under the status bar', ideology],
    ['03 - Unified UI on return', backToUnified],
  ] as const;

  for (const [name, frame] of frames) {
    await info.attach(name, { body: frame.body, contentType: 'image/png' });
  }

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
}, info) => {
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

  await info.attach('04 - Landing drawer behind the status bar', {
    body: menu.body, contentType: 'image/png',
  });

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

  test(`Safari keeps Playground conversion full-screen and stationary ${entry}`, async ({
    device, request, screen,
  }, info) => {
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

      const captureSurface = async (name: string): Promise<void> => {
        const frame = await captureSafariFrame(page, screen, 'Cancel conversion');

        await info.attach(name, { body: frame.body, contentType: 'image/png' });

        const chrome = await sampleSafariChrome(page, frame);

        expect.soft(chrome.topSeam).toBeLessThan(5);
        expect.soft(chrome.topContrast).toBeLessThan(5);
        expect.soft(chrome.bottomSeam).toBeLessThan(5);
      };

      const initial = await readPosition();

      await captureSurface('Conversion behind the status and address bars');

      // Swipe in the empty area so the route remains pending through both gestures.
      await screen.swipe('up', { distance: 340, duration: 540, startX: 45, startY: 680 });
      expect.soft(await readPosition()).toEqual(initial);
      await captureSurface('Conversion after swiping up');

      await screen.swipe('down', {
        distance: 240, duration: 540, startX: 45, startY: 250,
      });
      expect.soft(await readPosition()).toEqual(initial);
      await captureSurface('Conversion after swiping down');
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
