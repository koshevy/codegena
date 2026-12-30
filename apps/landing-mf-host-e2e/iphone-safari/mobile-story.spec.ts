import { expect, test } from '@mobilewright/test';
import { expect as playwrightExpect } from 'playwright/test';

import { openReturningSafariLanding } from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';

const chapters = ['01 / JSON SCHEMA', '02 / CLI', '03 / FOLDERING'];

test('iPhone Safari strengthens the prompt and shortens the first chapters', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request, 'light');

  await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }));
  await page.getByRole('textbox', { name: 'Prompt to copy into your AI assistant' })
    .waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => {
    const prompt = document.querySelector('.HeroIntro__prompt');

    return prompt ? Number(getComputedStyle(prompt).opacity) : 0;
  })).toBeCloseTo(0.66, 2);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'partially-faded-hero-prompt.png',
  );

  const { smallViewportHeight, storyTop } = await page.evaluate(() => {
    const story = document.querySelector('[aria-label="Landing feature sections"]');

    if (!story) {
      throw new Error('The landing feature story is missing.');
    }

    const ruler = document.createElement('div');

    ruler.style.cssText = 'position: absolute; visibility: hidden; height: 100svh';
    document.body.append(ruler);

    const viewportHeight = ruler.offsetHeight;

    ruler.remove();

    return {
      smallViewportHeight: viewportHeight,
      storyTop: window.scrollY + story.getBoundingClientRect().top,
    };
  });
  const blob = page.getByRole('progressbar', { name: 'Current feature scroll progress' });

  for (const [index, chapter] of chapters.entries()) {
    const midpoint = storyTop + (index + 0.5) * 1.8 * smallViewportHeight;

    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), midpoint);
    await page.getByText(chapter, { exact: true }).waitFor({ state: 'visible' });
    await expect.poll(async () => Number(await blob.getAttribute('aria-valuenow')))
      .toBeCloseTo(50, -1);
  }
});
