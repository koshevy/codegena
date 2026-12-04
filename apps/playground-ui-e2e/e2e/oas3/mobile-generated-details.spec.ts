import { getStoryUrl, mobileChromiumProject } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test.use(mobileChromiumProject.use);

test('mobile file warnings select the item and open details', async ({
  page,
}) => {
  const story = 'codegena-playground--one-password-connect-with-persistence';

  await page.goto(getStoryUrl(story));

  const list = page.getByRole('button', { name: 'List', exact: true });
  const tree = page.getByRole('tree', { name: 'Generated files' });
  const file = tree.locator('[data-node-id="index.ts"]');

  await list.tap();
  await file.getByRole('button', { name: 'Reveal warnings for index.ts' }).tap();

  const details = page.getByRole('region', { name: 'Generated file details' });

  const warning = details.getByRole('article', { name: /^Warning:/ }).first();
  const dialog = page.getByRole('dialog', { name: 'Specification warning' });

  await expect(warning).toBeInViewport();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'TypeScript', exact: true }))
    .toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Navigate', exact: true }).tap();
  await expect(file).toHaveAttribute('aria-checked', 'true');
});
