import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://www.npmjs.com/package/**', async (route) => {
    await route.fulfill({ body: 'npm package', contentType: 'text/plain' });
  });
});

test('opens the package root for re-exports on the same line', async ({
  context, page,
}) => {
  await page.goto(getStoryUrl('codegena-playground--module-references'));
  await page.getByRole('treeitem', { name: /account\.ts/ }).click();

  const details = page.getByRole('region', { name: 'Generated file details' });
  const actions = details.getByRole('button', {
    name: /^Explore module references on line/,
  });

  await expect(actions.locator('svg.lucide-scan-box')).toBeVisible();
  await actions.hover();
  await expect(page.getByRole('tooltip', { name: /^Explore module references on line/ }))
    .toBeVisible();

  const actionLabel = await actions.getAttribute('aria-label');
  const line = String(actionLabel).replace('Explore module references on line ', '');

  await actions.press('Enter');

  const menu = page.getByRole('dialog', { name: /^Explore module references on line/ });
  const ajv = menu.getByRole('button', { exact: true, name: 'Explore package ajv' });

  const parser = menu.getByRole('button', {
    exact: true,
    name: 'Explore package @babel/parser',
  });

  await expect(ajv.locator('svg.lucide-scan-box')).toBeVisible();
  await expect(parser.locator('svg.lucide-scan-box')).toBeVisible();
  await expect(menu).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(ajv).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(actions).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(parser).toBeFocused();

  const [packagePage] = await Promise.all([
    context.waitForEvent('page'),
    page.keyboard.press('Enter'),
  ]);

  await expect(packagePage).toHaveURL('https://www.npmjs.com/package/@babel/parser');
  await expect(menu).toBeHidden();
  await expect(details.locator('.active-line-number')).toHaveText(line);
  await expect(details.getByRole('heading', { name: 'account.ts' })).toBeVisible();
  await packagePage.close();

  await page.getByRole('treeitem', { name: /^Select Account declaration/ })
    .getByText('Account', { exact: true }).click();
  await expect(details.locator('.active-line-number')).toHaveText('6');
});

test('switches to Show selected when following a local import', async ({
  context, page,
}) => {
  await page.goto(getStoryUrl('codegena-playground--module-references'));
  await page.getByRole('button', { exact: true, name: 'Show details' }).click();

  const showAll = page.getByRole('button', { exact: true, name: 'Show all' });
  const showSelected = page.getByRole('button', { exact: true, name: 'Show selected' });

  await showAll.click();

  const details = page.getByRole('region', { name: 'Generated file details' });
  const fileNames = details.getByRole('heading', { level: 6 });

  await details.getByRole('button', {
    name: /^Explore module references on line/,
  }).click();

  const packageExport = page.getByRole('button', {
    exact: true,
    name: 'Explore package ajv',
  });

  await packageExport.hover();
  await expect(page.getByRole('tooltip', { name: 'Explore package ajv' }))
    .toBeVisible();

  const [packagePage] = await Promise.all([
    context.waitForEvent('page'),
    packageExport.click(),
  ]);

  await expect(packagePage).toHaveURL('https://www.npmjs.com/package/ajv');
  await packagePage.close();
  await expect(showAll).toHaveAttribute('aria-pressed', 'true');
  await expect(fileNames).toHaveText(['account.ts', 'status.ts']);

  const localImport = details.getByRole('button', {
    exact: true,
    name: 'Explore file ./status',
  });

  await expect(localImport.locator('svg.lucide-file-input')).toBeVisible();
  await localImport.hover();
  await expect(page.getByRole('tooltip', { name: 'Explore file ./status' }))
    .toBeVisible();
  await localImport.click();
  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');
  await expect(fileNames).toHaveText(['status.ts']);

  await showAll.click();
  await localImport.click();
  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');
  await expect(fileNames).toHaveText(['status.ts']);
});
