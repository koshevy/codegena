import type { Page } from '@playwright/test';

interface ViewportPoint {
  x: number;
  y: number;
}

/**
 * Sends the touch moves that Chromium can omit from synthesized scroll gestures.
 */
export async function swipeTouch(
  page: Page,
  start: ViewportPoint,
  delta: ViewportPoint,
): Promise<void> {
  const session = await page.context().newCDPSession(page);

  try {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [start],
    });

    await [0.25, 0.5, 0.75, 1].reduce(async (previous, progress) => {
      await previous;
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{
          x: start.x + delta.x * progress,
          y: start.y + delta.y * progress,
        }],
      });
    }, Promise.resolve());

    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  }
  finally {
    await session.detach();
  }
}
