import { expect, test } from '@mobilewright/test';

import { openReturningSafariLanding, tapSafariPoint } from './landing-safari';
import {
  captureSafariFrame,
  paintedPixelFraction,
  sampleSafariChrome,
  tapHeroPlayground,
  tapSafariControl,
} from './safari-native-surface';

test('Safari keeps the Playground wordmark painted through JSON keyboard use', async ({
  device,
  request,
  screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');
  const viewportHeight = (): Promise<number> => page.evaluate(() => (
    window.visualViewport?.height ?? 0
  ));

  await tapHeroPlayground(page, screen);
  await page.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible', timeout: 45_000 });
  await tapSafariControl(page, screen, page.getByRole('button', { name: 'JSON Schema' }));
  await page.getByRole('textbox', { name: 'Source schema code editor' })
    .waitFor({ state: 'attached' });

  const height = await viewportHeight();
  const ready = await captureSafariFrame(page, screen);

  await tapSafariPoint(page, screen, { x: 200, y: height - 94 });
  await expect.poll(() => screen.keyboard.isVisible()).toBe(true);

  const tapped = await captureSafariFrame(page, screen);

  // Safari can show its editing controls before expanding the software keyboard.
  await device.driver.typeText(' ');
  await expect.poll(viewportHeight).toBeLessThan(height - 100);

  const focused = await captureSafariFrame(page, screen);

  await screen.getByRole('button', { name: /^(done|hide keyboard)$/i }).tap();
  await expect.poll(() => screen.keyboard.isVisible()).toBe(false);
  await expect.poll(viewportHeight).toBeCloseTo(height, 0);

  const dismissed = await captureSafariFrame(page, screen);

  async function setWordmarkVisibility(visibility: '' | 'hidden'): Promise<void> {
    await page.evaluate(async (value) => {
      const wordmark = document.querySelector<SVGElement>(
        '[data-playground-status-artwork] svg',
      );

      if (!wordmark) {
        throw new Error('The wordmark is missing.');
      }

      wordmark.style.visibility = value;
      await new Promise<void>((resolve) => requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      }));
    }, visibility);
  }

  await setWordmarkVisibility('hidden');

  const hidden = await captureSafariFrame(page, screen);
  const reference = await sampleSafariChrome(page, hidden, true);
  const original = await sampleSafariChrome(page, ready, true);

  await setWordmarkVisibility('');

  for (const [label, frame] of [
    ['Wordmark before keyboard focus', ready],
    ['Wordmark after tapping the editor', tapped],
    ['Wordmark with the iOS keyboard', focused],
    ['Wordmark after keyboard dismissal', dismissed],
  ] as const) {
    await info.attach(label, { body: frame.body, contentType: 'image/png' });

    const painted = await sampleSafariChrome(page, frame, true);

    expect(paintedPixelFraction(painted.wordmark, reference.wordmark), label)
      .toBeGreaterThan(0.03);
    expect(paintedPixelFraction(painted.wordmark, original.wordmark), label)
      .toBeLessThan(0.15);
  }
});
