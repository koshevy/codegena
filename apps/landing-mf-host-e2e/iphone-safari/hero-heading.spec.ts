import { expect, test } from '@mobilewright/test';

import { attachSafariTab, openSafariLanding } from './landing-safari';

const finalHeading = 'You don\'t need expensive models. You need deterministic tools.';

test.use({ video: 'on' });

test('iPhone Safari shows the closing hero headline as the next section enters', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const { landingUrl, page: startPage } = await openSafariLanding(device, request);

  await startPage.evaluate(() => {
    localStorage.setItem('codegena:cookie-consent', 'disableAnalytics');
    sessionStorage.setItem('codegena:under-construction', 'acknowledged');
  });
  await startPage.reload();

  const page = await attachSafariTab(device, landingUrl);

  await page.getByRole('button', { name: 'How to install' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);
  await page.getByRole('heading', { name: finalHeading }).waitFor({ state: 'visible' });

  await testInfo.attach('Closing hero headline', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  const frames = await page.evaluate(async () => {
    const heading = document.querySelector('.Hero__heading');
    const menu = document.querySelector('button[aria-label="Open navigation menu"]');

    if (!heading || !menu) {
      throw new Error('The hero headline and menu control must be present');
    }

    const samples = [];

    for (const scrollTop of [870, 890, 910, 930, 910, 890, 870]) {
      window.scrollTo({ top: scrollTop, behavior: 'instant' });
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });

      const lines = [...heading.querySelectorAll('.PhraseLine__closing')];
      const viewport = window.visualViewport;
      const menuBottom = menu.getBoundingClientRect().bottom;
      const lineBounds = lines.map((line) => {
        const { left, right, top, bottom } = line.getBoundingClientRect();
        const { opacity, visibility } = getComputedStyle(line);

        return { left, right, top, bottom, opacity, visibility };
      });

      const visible = viewport && lineBounds.length === 2 && lineBounds.every((line) => (
        line.left >= viewport.offsetLeft
        && line.right <= viewport.offsetLeft + viewport.width
        && line.top >= Math.max(viewport.offsetTop, menuBottom)
        && line.bottom <= viewport.offsetTop + viewport.height
        && line.bottom > line.top
        && line.opacity === '1'
        && line.visibility === 'visible'
      ));

      samples.push({
        scrollTop,
        visible: Boolean(visible),
        positions: lineBounds.map((line) => [
          Math.round(line.left),
          Math.round(line.top),
        ]),
      });
    }

    return samples;
  });

  expect(frames.filter(({ visible }) => !visible), 'Both closing lines fit on the screen')
    .toEqual([]);

  const positions = new Set(frames.map((frame) => JSON.stringify(frame.positions)));

  expect(positions.size, 'Both lines stay steady in the viewport during the hero handoff')
    .toBe(1);
});
