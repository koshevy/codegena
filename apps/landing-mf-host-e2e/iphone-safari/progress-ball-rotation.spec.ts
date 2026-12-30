import { expect, test } from '@mobilewright/test';
import type { Page } from 'mobilewright';
import { expect as playwrightExpect } from 'playwright/test';

import {
  expectFeatureProgress,
  openReturningSafariLanding,
  scrollToFeatureProgress,
  waitForCodePreview,
} from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';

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

test.skip('Safari resumes the JSON Schema progress ball after rotating back', async ({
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

  const progress = 0.06;

  await scrollToFeatureProgress(page, progress);
  await chapter.waitFor({ state: 'visible' });
  await expect.poll(readPercent).toBe(25);
  await preview.waitFor({ state: 'visible' });
  await waitForCodePreview(page, 'activity/api-request.ts');
  await expectFeatureProgress(page, progress);

  const sourceBeforeRotation = await preview.textContent();
  const before = await readBall(page);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'progress-ball-before-rotation.png',
  );

  try {
    await device.setOrientation('landscape');
    await screen.getByText(noticeTitle, { exact: true }).waitFor({ state: 'visible' });
    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page),
    ).toMatchSnapshot('landscape-portrait-notice.png');
  }
  finally {
    await device.setOrientation('portrait');
  }

  await notice.waitFor({ state: 'hidden' });
  await expect.poll(readScroll).toBeCloseTo(before.scroll, 0);
  await chapter.waitFor({ state: 'visible' });
  await preview.waitFor({ state: 'visible' });
  await expect.poll(() => preview.textContent()).toBe(sourceBeforeRotation);
  await new Promise<void>((resolve) => setTimeout(resolve, 3_000));

  const restored = await readBall(page);

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'progress-ball-restored-to-portrait.png',
  );
  await screen.swipe('up', { distance: 300, duration: 650, startX: 24, startY: 620 });
  await expect.poll(readPercent).toBeGreaterThan(restored.percent + 8);

  const after = await readBall(page);

  await info.attach('Progress ball positions', {
    body: JSON.stringify({ before, restored, after }), contentType: 'application/json',
  });

  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'progress-ball-farther-down.png',
  );
  expect(Math.abs(restored.center - before.center)).toBeLessThanOrEqual(12);
  expect(after.center - restored.center).toBeGreaterThan(60);
});
