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

  const glyphs = await frames.evaluateAll((items, interval) => {
    const animations = items.flatMap((item) => item.getAnimations());
    const samples = Array.from({ length: 9 }, (_, index) => (index + 0.5) * interval);

    animations.forEach((animation) => animation.pause());

    return samples.map((time) => {
      animations.forEach((animation) => {
        animation.currentTime = time;
      });

      return items.flatMap((item, index) => (
        getComputedStyle(item).opacity === '1'
          ? [{ index, fill: item.lastElementChild?.getAttribute('d') }]
          : []
      ));
    });
  }, intervalMs);

  expect(glyphs.map((sample) => sample.map(({ index }) => index)))
    .toEqual([[0], [1], [2], [3], [4], [5], [6], [7], [0]]);

  const fills = glyphs.flat().map(({ fill }) => fill);

  expect(fills.every(Boolean)).toBe(true);
  expect(new Set(fills)).toHaveProperty('size', 7);
  expect(fills[3]).toBe(fills[5]);
  expect(fills[0]).toBe(fills[8]);
});
