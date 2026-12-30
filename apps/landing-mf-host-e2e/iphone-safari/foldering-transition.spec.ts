import { expect, test } from '@mobilewright/test';
import { expect as playwrightExpect } from 'playwright/test';

import {
  openReturningSafariLanding,
  scrollToFeatureProgress,
} from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';
import { observeFolderingTransition } from '../foldering-transition';

test('iPhone Safari keeps the foldering slides joined during both transitions', async ({
  device,
  request,
  screen,
}) => {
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
    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page),
    ).toMatchSnapshot(`foldering-example-${index + 1}.png`);
  }
});
