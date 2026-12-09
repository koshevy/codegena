import { getStoryUrl, mobileChromiumProject } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test.use(mobileChromiumProject.use);

test('adds and reveals a local import in the mobile editor', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--module-references'));
  await page.getByRole('treeitem', { name: /account\.ts/ }).tap();
  await page.getByRole('button', { exact: true, name: 'TypeScript' }).tap();

  const details = page.getByRole('region', { name: 'Generated file details' });
  const glyphName = 'Explore file ./status.js';
  const referenceLine = details.locator('[data-line][data-active]').filter({
    has: page.getByRole('button', { exact: true, name: glyphName }),
  });

  await expect(details.locator('.active-line-number')).toHaveText('1');
  await details.getByRole('button', { exact: true, name: glyphName }).tap();
  await expect(details.getByRole('heading', { name: 'status.ts' })).toBeInViewport();
  await expect(details.getByRole('heading', { name: 'account.ts' })).toBeVisible();
  await expect(referenceLine).toHaveAttribute('data-active', 'true');
});

test('selects related files from the mobile details badge', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--module-references'));
  await page.getByRole('treeitem', { name: /account\.ts/ }).tap();
  await page.getByRole('button', { exact: true, name: 'TypeScript' }).tap();

  const showAll = page.getByRole('button', { exact: true, name: 'Show all' });
  const showSelected = page.getByRole('button', { exact: true, name: 'Show selected' });

  await showAll.tap();

  const details = page.getByRole('region', { name: 'Generated file details' });
  const badge = details.getByRole('button', {
    exact: true,
    name: 'Explore 1 external relation for account.ts',
  });

  await badge.tap();
  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    'account.ts',
    'status.ts',
  ]);
});
