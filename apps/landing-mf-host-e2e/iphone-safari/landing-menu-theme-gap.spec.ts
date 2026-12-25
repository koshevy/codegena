import { expect, test } from '@mobilewright/test';
import assert from 'node:assert/strict';

import { openReturningSafariLanding } from './landing-safari';

test('iPhone Safari leaves a 3.5rem gap above the landing theme controls', async ({
  device,
  request,
  screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);

  await screen.getByRole('button', { name: 'Open navigation menu' }).tap();

  const menu = page.getByRole('region', { name: 'Navigation overlay' });
  const playground = menu.getByRole('link', { name: 'Playground', exact: true });
  const theme = menu.getByRole('group', { name: 'Theme', exact: true });

  await theme.waitFor({ state: 'visible' });

  const lastLink = await playground.boundingBox();
  const themeGroup = await theme.boundingBox();

  const rootFontSize = await page.evaluate(() => (
    Number(getComputedStyle(document.documentElement).fontSize.replace('px', ''))
  ));

  assert(lastLink && themeGroup, 'The landing menu is missing its controls.');

  await info.attach('Landing menu and theme controls', {
    body: await screen.screenshot(), contentType: 'image/png',
  });
  expect((themeGroup.y - lastLink.y - lastLink.height) / rootFontSize)
    .toBeCloseTo(3.5, 1);
});
