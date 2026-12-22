import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

const sourceFile = '_common/file.ts';
const fileConsumer = 'files/get-file-details/response-files-get-file-details.ts';
const relatedModel = 'items/_common/full-item.ts';
const sharedBarrel = '_common/index.ts';

const filesInOtherDirectories = [
  'files/get-all-inside-item/files-get-all-files-inside-item-response.ts',
  fileConsumer,
  'items/_common/file-writable.ts',
  relatedModel,
];

test('reveals every related file through collapsed directories', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));
  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByRole('button', { exact: true, name: 'Expand ./_common' }).click();

  await tree.getByRole('treeitem', { name: /Expand _common\/file\.ts/ })
    .getByText('file.ts', { exact: true }).click();

  const expandFiles = tree.getByRole('button', { exact: true, name: 'Expand ./files' });
  const expandItems = tree.getByRole('button', { exact: true, name: 'Expand ./items' });

  await expect(expandFiles).toBeVisible();
  await expect(expandItems).toBeVisible();

  const showAll = page.getByRole('button', { exact: true, name: 'Show all' });
  const showSelected = page.getByRole('button', { exact: true, name: 'Show selected' });

  await showAll.click();

  const details = page.getByRole('region', { name: 'Generated file details' });
  const relations = details.getByRole('button', {
    exact: true,
    name: `Explore 5 external relations for ${sourceFile}`,
  });

  await relations.hover();
  await expect(page.getByRole('tooltip', {
    exact: true,
    name: '5 files linked by imports or re-exports',
  })).toBeVisible();

  await relations.click();
  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');

  await expect(tree.getByRole('button', {
    exact: true,
    name: 'Collapse ./files/get-all-inside-item',
  })).toBeVisible();
  await expect(tree.getByRole('button', {
    exact: true,
    name: 'Collapse ./files/get-file-details',
  })).toBeVisible();
  await expect(tree.getByRole('button', {
    exact: true,
    name: 'Collapse ./items/_common',
  })).toBeVisible();

  const sharedDirectory = tree.getByRole('treeitem', { name: /^Collapse \.\/_common / });
  const barrelRow = sharedDirectory.getByRole('treeitem', {
    exact: true,
    name: 'TypeScript index.ts',
  });

  await expect(barrelRow).toHaveAttribute('aria-checked', 'true');
  await Promise.all(filesInOtherDirectories.map(async (fileName) => {
    const row = tree.getByRole('treeitem', { name: new RegExp(RegExp.escape(fileName)) });

    await expect(row).toHaveAttribute('aria-checked', 'true');
  }));

  await tree.getByRole('button', { exact: true, name: 'Collapse ./files' }).click();
  await expect(expandFiles).toBeVisible();
  await showAll.click();
  await relations.click();
  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');
  await expect(tree.getByRole('button', {
    exact: true,
    name: 'Collapse ./files/get-file-details',
  })).toBeVisible();

  await page.getByRole('button', { exact: true, name: 'Graph' }).click();

  const header = page.getByRole('group', { name: 'Generated output header' });

  await header.click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Collapse all directories' }).click();

  const projectionNode = page.getByRole('group', {
    exact: true,
    name: `${fileConsumer} generated file`,
  });

  await expect(projectionNode).toBeHidden();
  await showAll.click();
  await relations.click();
  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');

  const exploredFiles = [sourceFile, sharedBarrel, ...filesInOtherDirectories];

  await Promise.all(exploredFiles.map(async (fileName) => {
    const node = page.getByRole('group', {
      exact: true,
      name: `${fileName} generated file`,
    });

    await expect(node).toContainClass('selected');
  }));
});

test('activity relations replace the directory selection in the list', async ({
  page,
}) => {
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));
  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });
  const activity = tree.locator('[role="treeitem"][data-node-id="activity"]');

  await activity.getByText('activity', { exact: true }).click();
  await expect(activity).toHaveAttribute('aria-checked', 'true');

  const details = page.getByRole('region', { name: 'Generated file details' });
  const origin = 'activity/activity-get-api-requests-response.ts';

  await details.getByRole('button', {
    name: `Explore 3 external relations for ${origin}`,
    exact: true,
  }).click();
  await expect(activity).toHaveAttribute('aria-checked', 'mixed');
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    origin,
    'activity/api-request.ts',
    'activity/index.ts',
    'activity/response-activity-get-api-requests.ts',
  ]);

  await expect(tree.locator('[role="treeitem"][data-node-id="activity/api-request.ts"]'))
    .toHaveAttribute('aria-checked', 'true');
});
