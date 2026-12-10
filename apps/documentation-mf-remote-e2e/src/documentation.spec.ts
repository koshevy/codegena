import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect } from '@playwright/test';

const sections = [
  { path: '/roadmap-and-status', title: 'Roadmap and status' },
  { path: '/guide/get-started', title: 'Get started' },
  { path: '/overview/core-features', title: 'Core features' },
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
  { path: '/overview/why', title: 'Why?' },
  { path: '/overview/comparisons', title: 'Comparisons' },
  { path: '/overview/promising-areas', title: 'Promising areas' },
  { path: '/guide/ui-playground', title: 'UI Playground' },
  { path: '/guide/typescript-library', title: 'TypeScript library' },
  { path: '/guide/plugins/ajv-validators', title: 'AJV validators' },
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

test('opens a bookmarked article with its query and section intact', async ({ page }) => {
  await page.goto('/core-features?from=bookmark#graph-and-search');

  await expect(page)
    .toHaveURL('/overview/core-features?from=bookmark#graph-and-search');
  await expect(page.getByRole('heading', { name: 'Graph and search', level: 2 }))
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
  await expect(page.getByRole('heading', { name: 'Generate TypeScript', level: 2 }))
    .toBeInViewport();
});

test('follows previous and next article links across categories', async ({ page }) => {
  await page.goto('/guide/typescript-library');

  const pages = page.getByRole('navigation', { name: 'Docs pages' });

  await pages.getByRole('link', { name: 'Previous: Guide UI Playground', exact: true })
    .click();
  await expect(page).toHaveURL('/guide/ui-playground');
  await expect(page.getByRole('heading', { name: 'UI Playground', level: 1 }))
    .toBeVisible();
  await pages.getByRole('link', { name: 'Next: Guide TypeScript library', exact: true })
    .click();
  await expect(page).toHaveURL('/guide/typescript-library');
  await pages.getByRole('link', {
    name: 'Next: Extend and contributing Create own plugin',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/extend-and-contributing/create-own-plugin');
  await expect(page.getByRole('heading', { name: 'Create own plugin', level: 1 }))
    .toBeVisible();
});
