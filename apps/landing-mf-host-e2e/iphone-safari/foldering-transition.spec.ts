import { expect, test } from '@mobilewright/test';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import {
  openReturningSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import { observeFolderingTransition } from '../foldering-transition';

test('iPhone Safari keeps the foldering slides joined during both transitions', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request);

  await scrollToFeatureProgress(page, 0.55);
  await page.getByRole('button', {
    name: 'Expand foldering example oas3-onepassword-connect.json',
  }).waitFor({ state: 'visible' });

  for (const [index, fileName] of [
    [1, 'items/update-subset-attributes/index.ts'],
    [0, 'oas3-onepassword-connect.json'],
  ] as const) {
    const button = page.getByRole('button', {
      name: `Show foldering example ${index + 1}: ${fileName}`,
    });

    await page.evaluate(observeFolderingTransition, index);
    await button.click();
    await expect.poll(() => page.evaluate(() => (
      document.querySelector<HTMLElement>(
        '[aria-label="OnePassword generated file hierarchy"] .SlideWindow__viewport',
      )?.dataset['slideTransition']
    ))).toBe('continuous');
    await attachSafariScreenshot(testInfo, screen, fileName);
  }
});
