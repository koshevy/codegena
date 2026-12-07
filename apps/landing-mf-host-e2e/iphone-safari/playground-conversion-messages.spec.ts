import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';

import { openReturningSafariLanding } from './landing-safari';
import { captureSafariFrame, tapHeroPlayground } from './safari-native-surface';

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
    const artwork = pending?.querySelector('svg[viewBox="0 0 640 640"]')?.parentElement;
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

function readIconAngle(page: Page): Promise<number | null> {
  return page.evaluate(() => {
    const mark = document.querySelector(
      '[data-playground-pending] svg[viewBox="0 0 640 640"]',
    );

    if (!mark) {
      return null;
    }

    const { transform } = window.getComputedStyle(mark);

    if (transform === 'none') {
      return 0;
    }

    const { a, b } = new DOMMatrixReadOnly(transform);
    const degrees = Math.round(Math.atan2(b, a) * 180 / Math.PI);

    return (degrees + 360) % 360;
  });
}

async function expectConversionProgress(
  page: Page,
  message: ReturnType<Page['locator']>,
  capture: (name: string) => Promise<void>,
): Promise<void> {
  await expect.poll(() => message.textContent()).toBe(messages[0]);

  let messageTime = performance.now();
  const before = await readPosition(page);

  await capture('Playground conversion has started');
  await expect.poll(() => readIconAngle(page), { timeout: 1700 }).toBe(60);

  const firstTurn = performance.now();

  await expect.poll(() => readIconAngle(page), { timeout: 1500 }).toBe(120);
  expect(performance.now() - firstTurn).toBeGreaterThan(550);

  for (const [index, caption] of messages.slice(1).entries()) {
    await expect.poll(() => message.textContent(), {
      intervals: [100],
      timeout: 7500,
    }).toBe(caption);

    const nextMessageTime = performance.now();
    const interval = nextMessageTime - messageTime;

    expect(interval, 'Each caption is given six seconds')
      .toBeGreaterThan(index === 0 ? 4700 : 5500);
    expect(interval).toBeLessThan(6700);
    messageTime = nextMessageTime;
    expect(await readPosition(page)).toEqual(before);

    if (index === 3) {
      await capture('A multiline conversion caption');
    }
  }

  await capture('Final Playground conversion message');

  // Keep conversion pending past another caption interval.
  await page.evaluate(() => new Promise<void>((resolve) => {
    window.setTimeout(resolve, 6200);
  }));
  await expect.poll(() => message.textContent()).toBe(finalMessage);
}

test('iPhone Safari rotates the conversion artwork and advances its messages', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);
  const pending = page.getByRole('status', { name: 'Specification is converting' });
  const release = await holdConversion(page);

  const capture = async (name: string): Promise<void> => {
    const frame = await captureSafariFrame(page, screen, cancelName);

    await info.attach(name, { body: frame.body, contentType: 'image/png' });
  };

  try {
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
