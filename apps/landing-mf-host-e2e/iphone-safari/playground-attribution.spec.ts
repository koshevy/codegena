import { expect, test } from '@mobilewright/test';

import { openReturningSafariLanding } from './landing-safari';
import { tapHeroPlayground } from './safari-native-surface';

test('Safari centers the React Flow link below the address bar', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await tapHeroPlayground(page, screen);
  await page.getByRole('button', { name: 'Graph', exact: true }).click();
  await page.getByRole('link', { name: 'React Flow attribution', exact: true })
    .waitFor({ state: 'attached' });

  await expect.poll(() => page.evaluate(() => {
    const area = document.querySelector('.react-flow');
    const credit = area?.querySelector('.react-flow__attribution');
    const link = credit?.querySelector('a');
    const viewport = window.visualViewport;

    if (!area || !credit || !link || !viewport) {
      return null;
    }

    const graph = area.getBoundingClientRect();
    const bounds = credit.getBoundingClientRect();
    const textColor = getComputedStyle(link).color;
    const alpha = textColor.match(/^rgba\(.+, (0\.[0-9]+)\)$/);
    const graphCenter = graph.left + graph.width / 2;
    const creditCenter = bounds.left + bounds.width / 2;

    return {
      centered: Math.abs(creditCenter - graphCenter) <= 1,
      clear: getComputedStyle(credit).backgroundColor === 'rgba(0, 0, 0, 0)',
      belowAddressBar: bounds.top > viewport.offsetTop + viewport.height,
      insideGraph: bounds.bottom < graph.bottom,
      translucent: !!alpha && Number(alpha[1]) > 0.5,
    };
  })).toMatchObject({
    centered: true,
    clear: true,
    belowAddressBar: true,
    insideGraph: true,
    translucent: true,
  });

  await info.attach('12 - React Flow attribution below the address bar', {
    body: await screen.screenshot(), contentType: 'image/png',
  });
});
