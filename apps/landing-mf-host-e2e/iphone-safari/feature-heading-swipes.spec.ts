import { expect, test } from '@mobilewright/test';
import type { Device, Page, Screen } from 'mobilewright';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import {
  attachSafariTab,
  dismissCookieNotice,
  nativeSafariPoint,
} from './landing-safari';
import { measureSafariPosition } from './measure-safari-position';
import { getMobileFeatureProgress } from '../mobile-feature-progress';

test.use({ video: 'off' });

const landingOrigin = process.env['BASE_URL'] ?? 'http://127.0.0.1:8104';

async function swipeIntoJsonSchema(page: Page, screen: Screen): Promise<void> {
  // Start inside the first code example so short swipes cannot change slides.
  const firstExampleProgress = getMobileFeatureProgress(0.03);

  const targetScroll = await page.evaluate((progress) => {
    const story = document.getElementById('playground');

    if (!story) {
      throw new Error('Could not find the feature story.');
    }

    const { height, top } = story.getBoundingClientRect();

    return window.scrollY + top + (height - window.innerHeight) * progress;
  }, firstExampleProgress);

  let scroll = await page.evaluate(() => window.scrollY);

  for (let swipe = 0; swipe < 10 && scroll < targetScroll - 30; swipe += 1) {
    const endY = 455 - Math.min(340, targetScroll - scroll);

    await screen.gesture({
      pointers: [[
        { x: 40, y: 455, time: 0 },
        { x: 40, y: endY + 16, time: 360 },
        { x: 40, y: endY, time: 620 },
        { x: 40, y: endY, time: 780 },
      ]],
    });

    const nextScroll = await page.evaluate(() => window.scrollY);

    expect(nextScroll, 'The native gesture scrolls towards the feature')
      .toBeGreaterThan(scroll);
    scroll = nextScroll;
  }

  expect(Math.abs(scroll - targetScroll), 'The first code example is in view')
    .toBeLessThanOrEqual(30);
}

async function openLandingForMotionTest(device: Device, screen: Screen): Promise<Page> {
  const url = `${landingOrigin}/?safariMotion=${randomUUID()}`;

  await device.openUrl(url);

  const page = await attachSafariTab(device, url);
  const consent = page.getByRole('region', { name: 'Cookies and privacy' });

  await page.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });

  if (await consent.isVisible()) {
    await dismissCookieNotice(page, screen);
  }

  return page;
}

async function swipeBackAndForth(screen: Screen): Promise<void> {
  const swipePoint = { duration: 140, startX: 38, startY: 410 };

  for (const distance of [26, 14, 35, 16]) {
    await screen.swipe('up', { ...swipePoint, distance });
    await screen.swipe('down', { ...swipePoint, distance });
  }
}

test('Safari keeps JSON Schema steady after swiping from the hero', async ({
  device, screen,
}, testInfo) => {
  const page = await openLandingForMotionTest(device, screen);

  await swipeIntoJsonSchema(page, screen);

  const heading = page.getByRole('heading', {
    name: 'Most detailed JSON Schema support',
  });

  const docsLink = page.getByRole('link', { name: 'Reveal in documentation' }).first();

  const preview = page.getByRole('region', { name: 'Generated TypeScript examples' })
    .getByRole('group', { name: /^Example \d+\/4:/ });
  const measuredControls = [heading, docsLink, preview];
  const labels = ['Heading', 'Documentation link', 'Code preview'];

  for (const control of measuredControls) {
    await control.waitFor({ state: 'visible' });
  }

  const bounds = await Promise.all(
    measuredControls.map((control) => control.boundingBox()),
  );

  const origin = await nativeSafariPoint(page, screen, { x: 0, y: 0 });
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  const video = testInfo.outputPath('json-schema-short-swipes.mp4');

  await page.evaluate(() => {
    const state = document.documentElement.dataset;
    let previous = window.scrollY;

    window.addEventListener('scroll', () => {
      const current = window.scrollY;

      if (current > previous) {
        state['motionTestForward'] = 'true';
      }
      else if (current < previous) {
        state['motionTestBackward'] = 'true';
      }

      previous = current;
    }, { passive: true });
  });

  await device.startRecording({ output: video });

  try {
    await swipeBackAndForth(screen);
  }
  finally {
    await device.stopRecording();
  }

  await testInfo.attach('Native short swipes', { path: video, contentType: 'video/mp4' });

  const directions = await page.evaluate(() => {
    const { motionTestForward, motionTestBackward } = document.documentElement.dataset;

    return [motionTestForward, motionTestBackward];
  });

  expect(directions, 'The swipes scroll the document in both directions')
    .toEqual(['true', 'true']);

  for (const [index, region] of bounds.entries()) {
    const label = labels[index];

    assert(region, `The measured ${label} has no visible bounds.`);

    const positions = await measureSafariPosition(video, viewportWidth, origin, {
      ...region, width: Math.min(region.width, 160), height: Math.min(region.height, 44),
      x: Math.max(region.x, 15),
    });
    const x = positions.map((position) => position.x);
    const y = positions.map((position) => position.y);
    const travel = {
      x: Math.max(...x) - Math.min(...x),
      y: Math.max(...y) - Math.min(...y),
    };

    await testInfo.attach(`${label} positions from the window origin`, {
      body: JSON.stringify(positions), contentType: 'application/json',
    });

    expect(positions.length, `${label} is tracked through consecutive native frames`)
      .toBeGreaterThan(60);
    expect.soft(travel.x, `${label} horizontal travel in CSS pixels`)
      .toBeLessThanOrEqual(1);
    expect.soft(travel.y, `${label} vertical travel in CSS pixels`)
      .toBeLessThanOrEqual(1);
  }
});
