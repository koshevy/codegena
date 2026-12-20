import { expect, test } from '../fixtures';
import { getInteractiveLandingFeatures, scrollSecondScreenTo } from './landing-journey';

const golosFont = /^"Golos Text",/;
const robotoFont = /^"?Roboto"?,/;

test('uses scoped fonts on landing @desktop-menu', async ({ page }) => {
  await page.goto('/?testingMode=true');

  const hero = page.getByRole('region', { name: 'Welcome' });
  const intro = hero.locator('.HeroIntro__copy').getByRole('paragraph');
  const playground = hero.getByRole('link', { name: 'Playground', exact: true });

  await expect(hero.getByRole('heading', { level: 1 }))
    .toHaveCSS('font-family', golosFont);
  await expect(intro).toHaveCSS('font-family', robotoFont);
  await expect(playground).toHaveCSS('font-family', robotoFont);
  await expect(hero.getByRole('button', { name: 'How to install', exact: true }))
    .toHaveCSS('font-family', robotoFont);

  const features = getInteractiveLandingFeatures(page);

  await scrollSecondScreenTo(page, 6 / 17);
  await expect(features.getByRole('heading', { name: /^One CLI for/ }))
    .toHaveCSS('font-family', golosFont);
  await expect(features.getByText(/^The CLI gives developers a direct way/))
    .toHaveCSS('font-family', robotoFont);
  await expect(features.getByRole('link', { name: 'Reveal in documentation' }))
    .toHaveCSS('font-family', robotoFont);

  await scrollSecondScreenTo(page, 11.90909 / 17);
  await expect(features.getByRole('button', { name: /^Try searching GitHub/ }))
    .toHaveCSS('font-family', robotoFont);

  await scrollSecondScreenTo(page, 15.5 / 17);
  await expect(features.getByRole('button', { name: 'Simplest pet store', exact: true }))
    .toHaveCSS('font-family', robotoFont);
  await expect(page.getByRole('heading', { name: 'Complexity management', exact: true }))
    .toHaveCSS('font-family', golosFont);
  await expect(page.getByRole('heading', { name: 'Spec first', exact: true }))
    .toHaveCSS('font-family', golosFont);
  await expect(page.getByText(/^In the age of AI, writing code/))
    .toHaveCSS('font-family', robotoFont);
  await expect(page.getByText(/^Use OpenAPI and business-level specifications/))
    .toHaveCSS('font-family', robotoFont);

  await page.getByRole('button', { name: 'Open navigation menu' }).click();

  const menu = page.getByRole('navigation', { name: 'Navigation drawer' });

  await expect(menu.getByRole('link', { name: 'Docs', exact: true }))
    .toHaveCSS('font-family', golosFont);
  await expect(menu.getByRole('button', { name: 'Light', exact: true }))
    .toHaveCSS('font-family', golosFont);

  const robotoResources = await page.evaluate(async () => {
    await document.fonts.ready;

    return performance.getEntriesByType('resource')
      .filter(({ name }) => name.endsWith('/assets/ui-theme/roboto-latin-variable.woff2'))
      .length;
  });

  expect(robotoResources).toBe(1);
});

test('uses the same fonts inside embedded Docs', async ({ page }) => {
  await page.goto('/docs/guide/ui-playground/work-locally');

  const article = page.getByRole('article');
  const prose = article.getByText(/Everything runs in the browser/);
  const alert = article.getByRole('alert')
    .filter({ hasText: 'The Playground will soon do more' });

  await expect(article.getByRole('heading', { level: 1 }))
    .toHaveCSS('font-family', golosFont);
  await expect(prose).toHaveCSS('font-family', robotoFont);
  await expect(alert).toHaveCSS('font-family', robotoFont);
});
