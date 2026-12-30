import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import { holdPreloaderSymbol, openReturningSafariLanding } from './landing-safari';
import { captureSafariFrame, tapHeroPlayground } from './safari-native-surface';
import { withScreenShotMasks } from './with-screenshot-masks';

const finalMessage
  = 'I’m still working on it. Thanks for bearing with me a little longer.';
const messages = [
  'Specification conversion has started',
  'Conversion runs entirely in your browser',
  'It works like the CLI, without a server or cloud service',
  'I’m building a fully indexed graph of data types and sources',
  'How long this takes depends on your device’s speed and workload',
  'The goal is to show that Codegena works in any environment',
  'You can use the same tools in a browser, a terminal, or an IDE',
  'Thanks for your patience. It should be ready soon.',
  'This is taking a little longer than expected',
  'It’s a complex job. I think you’ll like the result.',
  'You’ll be able to navigate between connected data types and their schemas',
  finalMessage,
];

const cancelName = 'Cancel conversion';
const captionMarkPrefix = 'playground-conversion-caption:';

async function recordCaptionChanges(page: Page): Promise<void> {
  await page.evaluate((markPrefix) => {
    let previousCaption = '';

    const observer = new MutationObserver(() => {
      const caption = document.querySelector(
        '[data-playground-pending] [role="status"] p',
      )?.textContent;

      if (!caption || caption === previousCaption) {
        return;
      }

      previousCaption = caption;
      performance.mark(markPrefix + caption);
    });

    observer.observe(document.body, {
      characterData: true,
      childList: true,
      subtree: true,
    });
  }, captionMarkPrefix);
}

function readCaptionInterval(page: Page, before: string, after: string): Promise<number> {
  return page.evaluate(({ prefix, earlier, later }) => {
    const [first] = performance.getEntriesByName(prefix + earlier, 'mark');
    const [second] = performance.getEntriesByName(prefix + later, 'mark');

    if (!first || !second) {
      throw new Error('Missing conversion caption timestamps.');
    }

    return second.startTime - first.startTime;
  }, { prefix: captionMarkPrefix, earlier: before, later: after });
}

async function holdConversion(page: Page): Promise<() => Promise<void>> {
  await page.evaluate(() => {
    const fetchResource = window.fetch.bind(window);

    const ready = new Promise<void>((resolve) => {
      window.addEventListener('release-conversion-messages', () => resolve(), {
        once: true,
      });
    });

    const fetchWhenReady: typeof window.fetch = async (input, init) => {
      if (input === '/api/specification' && init?.method === 'POST') {
        await ready;
      }

      return fetchResource(input, init);
    };

    Object.defineProperty(window, 'fetch', {
      configurable: true,
      value: fetchWhenReady,
      writable: true,
    });
  });

  return () => page.evaluate(() => {
    window.dispatchEvent(new Event('release-conversion-messages'));
  });
}

interface ConversionPosition {
  artworkTop: number;
  cancelTop: number;
  messageTop: number;
}

function readPosition(page: Page): Promise<ConversionPosition> {
  return page.evaluate(() => {
    const pending = document.querySelector('[data-playground-pending]');
    const message = pending?.querySelector('[role="status"] p');
    const artwork = pending?.querySelector('[role="status"] svg');
    const cancel = pending?.querySelector('button');

    if (!message || !artwork || !cancel) {
      throw new Error('Conversion controls are missing.');
    }

    return {
      artworkTop: artwork.getBoundingClientRect().top,
      cancelTop: cancel.getBoundingClientRect().top,
      messageTop: message.getBoundingClientRect().top,
    };
  });
}

function readVisibleGlyph(page: Page): Promise<number> {
  return page.evaluate(() => {
    const frames = document.querySelectorAll(
      '[data-playground-pending] [role="status"] svg g',
    );

    return [...frames].findIndex((frame) => getComputedStyle(frame).opacity === '1');
  });
}

async function expectConversionProgress(
  page: Page,
  message: ReturnType<Page['locator']>,
  capture: (snapshot: string, glyph?: string) => Promise<void>,
): Promise<void> {
  await expect.poll(() => message.textContent()).toBe(messages[0]);

  const before = await readPosition(page);

  await expect.poll(() => readVisibleGlyph(page)).toBeGreaterThanOrEqual(0);

  const firstGlyph = await readVisibleGlyph(page);

  await expect.poll(async () => {
    const glyph = await readVisibleGlyph(page);

    return glyph >= 0 && glyph !== firstGlyph;
  }).toBe(true);

  await capture('conversion-started.png', 'D');

  for (const [index, caption] of messages.slice(1).entries()) {
    await expect.poll(() => message.textContent(), {
      intervals: [100],
      timeout: 7500,
    }).toBe(caption);

    const interval = await readCaptionInterval(page, messages[index], caption);

    expect(interval, 'Each caption is given six seconds')
      .toBeGreaterThan(index === 0 ? 4700 : 5500);
    expect(interval).toBeLessThan(6700);
    expect(await readPosition(page)).toEqual(before);

    if (index === 3) {
      await capture('multiline-conversion-caption.png');
    }
  }

  await capture('final-conversion-message.png', 'N');

  // Keep conversion pending past another caption interval.
  await page.evaluate(() => new Promise<void>((resolve) => {
    window.setTimeout(resolve, 6200);
  }));
  await expect.poll(() => message.textContent()).toBe(finalMessage);
}

test('iPhone Safari cycles the branded artwork and advances its messages', async ({
  device, request, screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const pending = page.getByRole('status', { name: 'Specification is converting' });
  const release = await holdConversion(page);

  const capture = async (snapshot: string, glyph?: string): Promise<void> => {
    const resumeGlyphs = glyph ? await holdPreloaderSymbol(page, glyph) : undefined;

    try {
      const frame = await captureSafariFrame(page, screen, cancelName);

      playwrightExpect(
        await withScreenShotMasks(frame.body, screen, page),
      ).toMatchSnapshot(snapshot);
    }
    finally {
      await resumeGlyphs?.();
    }
  };

  try {
    await recordCaptionChanges(page);
    await tapHeroPlayground(page, screen);
    await pending.waitFor({ state: 'visible' });
    await expectConversionProgress(page, pending.locator('p'), capture);
    await screen.getByRole('button', { name: cancelName }).tap();
    await expect.poll(() => pending.isVisible()).toBe(false);
    await page.getByRole('region', { name: 'Welcome', exact: true })
      .waitFor({ state: 'visible' });
  }
  finally {
    await release();
  }
});
