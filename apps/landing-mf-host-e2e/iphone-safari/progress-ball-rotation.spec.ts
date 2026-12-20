import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';

import { openReturningSafariLanding, scrollToFeatureProgress } from './landing-safari';

const progressName = 'Current feature scroll progress';
const noticeTitle = 'Turn your phone vertically';

interface BallPosition {
  center: number;
  percent: number;
  scroll: number;
}

function readBall(page: Page): Promise<BallPosition> {
  return page.evaluate((name) => {
    const ball = document.querySelector(`[role="progressbar"][aria-label="${name}"]`);

    if (!ball) {
      throw new Error('The colored progress ball is missing.');
    }

    const bounds = ball.getBoundingClientRect();

    return {
      center: bounds.top + bounds.height / 2,
      percent: Number(ball.getAttribute('aria-valuenow')),
      scroll: window.scrollY,
    };
  }, progressName);
}

test('Safari resumes the JSON Schema progress ball after rotating back', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);
  const chapter = page.getByText('01 / JSON SCHEMA', { exact: true });

  const preview = page.locator(
    '#playground [data-illustration="code"] [role="group"][aria-hidden="false"] pre',
  );
  const notice = page.getByRole('heading', {
    name: noticeTitle, exact: true,
  });
  const readPercent = async (): Promise<number> => {
    const { percent } = await readBall(page);

    return percent;
  };
  const readScroll = async (): Promise<number> => {
    const { scroll } = await readBall(page);

    return scroll;
  };

  await expect.poll(() => page.evaluate(() => !!document.querySelector(
    '#playground [aria-label="Feature section scroll progress"]',
  ))).toBe(true);
  await scrollToFeatureProgress(page, 0.06);
  await chapter.waitFor({ state: 'visible' });
  await expect.poll(readPercent).toBeGreaterThan(10);
  await preview.waitFor({ state: 'visible' });

  const sourceBeforeRotation = await preview.textContent();
  const before = await readBall(page);

  await info.attach('JSON Schema progress ball before rotation', {
    body: await screen.screenshot(), contentType: 'image/png',
  });

  try {
    await device.setOrientation('landscape');
    await screen.getByText(noticeTitle, { exact: true }).waitFor({ state: 'visible' });
    await info.attach('Landscape portrait notice', {
      body: await screen.screenshot(), contentType: 'image/png',
    });
  }
  finally {
    await device.setOrientation('portrait');
  }

  await notice.waitFor({ state: 'hidden' });
  await expect.poll(readScroll).toBeCloseTo(before.scroll, 0);
  await chapter.waitFor({ state: 'visible' });
  await preview.waitFor({ state: 'visible' });
  await expect.poll(() => preview.textContent()).toBe(sourceBeforeRotation);

  const restored = await readBall(page);

  await info.attach('Progress ball after returning to portrait', {
    body: await screen.screenshot(), contentType: 'image/png',
  });
  await screen.swipe('up', { distance: 300, duration: 650, startX: 24, startY: 620 });
  await expect.poll(readPercent).toBeGreaterThan(restored.percent + 8);

  const after = await readBall(page);

  await info.attach('Progress ball farther down the JSON Schema section', {
    body: await screen.screenshot(), contentType: 'image/png',
  });
  await info.attach('Progress ball positions', {
    body: JSON.stringify({ before, restored, after }), contentType: 'application/json',
  });
  expect(Math.abs(restored.center - before.center)).toBeLessThanOrEqual(12);
  expect(after.center - restored.center).toBeGreaterThan(60);
});
