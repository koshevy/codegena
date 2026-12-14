import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect } from '@playwright/test';

const sections = [
  { path: '/roadmap-and-status', title: 'Roadmap and status' },
  { path: '/guide/get-started', title: 'Get started' },
  { path: '/core-features/overview', title: 'Overview' },
  {
    path: '/guide/extend-and-contributing/create-own-plugin',
    title: 'Create own plugin',
  },
  {
    path: '/guide/extend-and-contributing/contribute',
    title: 'Contribute to the Codegena',
  },
  { path: '/quality/security', title: 'Security' },
  { path: '/quality/personal-data-privacy', title: 'Personal data privacy' },
  { path: '/overview/faq', title: 'FAQ' },
  { path: '/blog', title: 'Blog' },
  { path: '/about', title: 'About' },
  { path: '/contacts', title: 'Contacts' },
  { path: '/overview/why', title: 'Why Codegena?' },
  { path: '/overview/comparisons', title: 'Comparisons' },
  { path: '/overview/promising-areas', title: 'Promising areas' },
  { path: '/guide/ui-playground/work-locally', title: 'Work locally' },
  { path: '/guide/typescript-library', title: 'TypeScript library' },
  { path: '/guide/plugins/ajv-validators', title: 'AJV validators plugin' },
  { path: '/guide/tools/playground-standalone', title: 'Playground standalone' },
  {
    path: '/quality/testing-and-quality-assurance',
    title: 'Testing and Quality Assurance',
  },
];

sections.forEach(({ path, title }) => {
  test(`opens ${title} directly`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole('heading', {
      name: title,
      exact: true,
      level: 1,
    })).toBeVisible();

    await expect(page.getByRole('contentinfo', {
      name: 'Site footer',
    })).toBeVisible();
  });
});

test('preserves indentation in each Why article code example', async ({ page }) => {
  await page.goto('/overview/why');

  const tabs = page.getByRole('tablist', { name: 'Generated TypeScript examples' });
  const example = page.getByRole('tabpanel');
  const code = example.getByRole('region', { name: 'typescript code example' });
  const firstExample = tabs.getByRole('tab', {
    name: 'Cross-referenced top-level types',
  });

  await expect(firstExample).toHaveAttribute('aria-selected', 'true');
  await expect(example).toContainText('first-level.ts');
  await expect(code).toContainText('export interface FirstLevel');
  await expect(code).toContainText(/^ {2}relatedItem\?:/m, { useInnerText: true });

  await firstExample.press('ArrowRight');
  await expect(example).toContainText('inline-object-composition-patterns.ts');
  await expect(code).toContainText('export type InlineObjectCompositionPatterns');
  await expect(code).toContainText(/^ {2}string,/m, { useInnerText: true });

  await tabs.getByRole('tab', { name: 'Patterned strings' }).click();
  await expect(example).toContainText('activity/api-request.ts');
  await expect(code).toContainText('export interface ApiRequest');
  await expect(code).toContainText(/^ {4}id\?:/m, { useInnerText: true });

  const demo = page.getByRole('img', { name: /^Playground demo showing a search/ });

  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();
  await expect.poll(() => demo.evaluate((element: HTMLImageElement) => (
    element.naturalWidth
  ))).toBeGreaterThan(0);
});

test('opens each Why article illustration in fullscreen', async ({ page }) => {
  await page.goto('/overview/why');

  const article = page.getByRole('article');
  const structure = page.getByRole('button', {
    name: /^Open in fullscreen: Playground showing generated files/,
  });
  const navigation = article.getByRole('button', {
    name: /^Open in fullscreen: Playground demo showing a search/,
  });

  const structureCaption = article.getByRole('figure')
    .filter({ has: structure })
    .locator('figcaption');
  const caption = await structureCaption.innerText();

  await structure.click();

  const structureDialog = page.getByRole('dialog', { name: 'Playground structure' });

  const structureImage = structureDialog.getByRole('img');

  await expect(structureImage).toBeVisible();
  await expect(structureImage).not.toHaveCSS('border-radius', '0px');
  await expect(structureDialog.locator('figcaption')).toHaveText(caption);
  await page.keyboard.press('Escape');
  await expect(structureDialog).toBeHidden();
  await expect(structure).toBeFocused();

  await navigation.click();

  const navigationDialog = page.getByRole('dialog', { name: 'Playground navigation' });
  const demo = navigationDialog.getByRole('img', {
    name: /^Playground demo showing a search/,
  });

  await expect(demo).toBeVisible();
  await expect.poll(() => demo.evaluate((element: HTMLImageElement) => (
    element.naturalWidth
  ))).toBeGreaterThan(0);
  await navigationDialog.getByRole('button', {
    name: 'Close Playground navigation fullscreen',
  }).click();
  await expect(navigationDialog).toBeHidden();
  await expect(navigation).toBeFocused();
});

test('opens a bookmarked article with its query and section intact', async ({ page }) => {
  await page.goto('/overview/core-features?from=bookmark#feature-map');

  await expect(page).toHaveURL('/core-features/overview?from=bookmark#feature-map');
  await expect(page.getByRole('heading', { name: 'Feature map', level: 2 }))
    .toBeInViewport();
});

test('opens the docs home and follows its Get started link', async ({ page }) => {
  await page.goto('/');

  const article = page.getByRole('article');
  const breadcrumbs = article.getByRole('navigation', { name: 'Breadcrumbs' });
  const home = breadcrumbs.getByRole('link', { name: 'Home', exact: true });

  await expect(article.getByRole('heading', {
    level: 1, name: 'Codegena documentation', exact: true,
  })).toBeVisible();
  await expect(breadcrumbs).toBeHidden();
  await article.getByRole('link', { name: 'Get started', exact: true }).click();
  await expect(page).toHaveURL('/guide/get-started');
  await expect(article.getByRole('heading', {
    level: 1, name: 'Get started', exact: true,
  })).toBeVisible();
  await expect(home).toHaveText('Home');
  await home.click();
  await expect(page).toHaveURL('/');
});

test('opens an old Get started section bookmark from the docs root', async ({ page }) => {
  await page.goto('/?from=bookmark#generate-typescript');

  await expect(page).toHaveURL('/guide/get-started?from=bookmark#generate-typescript');
  await expect(page.getByRole('paragraph').filter({
    hasText: 'Convert a specification to TypeScript.',
  })).toBeInViewport();
});

test('follows previous and next article links across categories', async ({ page }) => {
  await page.goto('/guide/typescript-library');

  const pages = page.getByRole('navigation', { name: 'Docs pages' });

  await pages.getByRole('link', {
    name: 'Previous: UI Playground Integrate into your web app',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/ui-playground/integrate-into-your-web-app');
  await expect(page.getByRole('heading', {
    name: 'Integrate into your web app',
    level: 1,
  })).toBeVisible();
  await pages.getByRole('link', { name: 'Next: Guide TypeScript library', exact: true })
    .click();
  await expect(page).toHaveURL('/guide/typescript-library');
  await pages.getByRole('link', {
    name: 'Next: Extend and contribute Create own plugin',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/extend-and-contributing/create-own-plugin');
  await expect(page.getByRole('heading', { name: 'Create own plugin', level: 1 }))
    .toBeVisible();
});
