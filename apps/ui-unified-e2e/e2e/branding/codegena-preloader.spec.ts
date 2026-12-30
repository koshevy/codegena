import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test('cycles through the branded glyphs at the configured interval', async ({ page }) => {
  const storyId = 'codegena-unified-ui-branding-codegena-preloader--light';
  const intervalMs = 250;

  await page.goto(getStoryUrl(storyId, 'size:lg;intervalMs:' + intervalMs));

  const artwork = page.locator('#storybook-root svg');
  const frames = artwork.locator('g');

  await expect(artwork).toHaveCSS('width', '128px');
  await expect(frames).toHaveCount(8);
  await expect(frames.first()).toHaveCSS('animation-duration', '2s');

  // Keep a full cycle inside the per-symbol timeout.
  await artwork.evaluate((element) => element.getAnimations({ subtree: true })
    .forEach((animation) => animation.updatePlaybackRate(3)));

  const symbols = ['C', 'O', 'D', 'E', 'G', 'E', 'N', 'A', 'C'];
  const fills: (string | null)[] = [];

  for (const [index, symbol] of symbols.entries()) {
    const frameIndex = index % 8;
    const frame = frames.nth(frameIndex);

    await expect(frame).toHaveAttribute('aria-label', symbol, { timeout: 1000 });
    await expect.poll(
      () => frames.evaluateAll((items) => items.flatMap((item, position) => (
        getComputedStyle(item).opacity === '1' ? [position] : []
      ))),
      { intervals: [25], timeout: 1000 },
    ).toEqual([frameIndex]);

    fills.push(await frame.locator('path').last().getAttribute('d'));
  }

  expect(fills.every(Boolean)).toBe(true);
  expect(new Set(fills)).toHaveProperty('size', 7);
  expect(fills[3]).toBe(fills[5]);
  expect(fills[0]).toBe(fills[8]);
});
