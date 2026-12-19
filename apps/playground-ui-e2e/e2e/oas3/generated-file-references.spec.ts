import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

import { getFileCard } from './file-details-navigation';

const detailsName = 'Generated file details';
const nestedBarrel = 'health/check-liveness/index.ts';
const nestedResponse = 'health/check-liveness/response-health-check-liveness.ts';

test('follows an import and type re-export in the graph', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));

  const origin = page.getByRole('group', {
    exact: true,
    name: 'index.ts generated file',
  });

  await origin.getByText('index.ts', { exact: true }).click();

  const details = page.getByRole('region', { name: detailsName });

  await details.getByRole('button', {
    exact: true,
    name: 'Explore file /health/check-liveness',
  }).click();
  await expect(page.getByRole('button', { name: 'Collapse ./health directory' }))
    .toBeVisible();
  await expect(page.getByRole('button', {
    name: 'Collapse ./health/check-liveness directory',
  })).toBeVisible();
  await expect(page.getByRole('group', { name: `${nestedBarrel} generated file` }))
    .toBeInViewport();
  await expect(details.getByRole('heading', {
    name: nestedBarrel,
    exact: true,
  })).toBeVisible();

  const reexport = details.getByRole('button', {
    exact: true,
    name: 'Explore file /health/check-liveness/response-health-check-liveness',
  });

  await reexport.click();

  await expect(page.getByRole('group', {
    exact: true,
    name: `${nestedResponse} generated file`,
  })).toBeInViewport();
  await expect(details.getByRole('heading', { level: 6 }))
    .toHaveText([nestedBarrel, nestedResponse, 'index.ts']);

  const response = details.getByRole('heading', { exact: true, name: nestedResponse });

  const getResponseOffset = async (): Promise<number> => {
    const [responseTop, detailsTop] = await Promise.all([
      response.evaluate((element) => element.getBoundingClientRect().top),
      details.evaluate((element) => element.getBoundingClientRect().top),
    ]);

    return Math.abs(responseTop - detailsTop);
  };

  await expect.poll(getResponseOffset).toBeLessThan(48);
  await response.hover();
  await page.mouse.wheel(0, -500);
  await expect.poll(getResponseOffset).toBeGreaterThan(48);
  await reexport.click();
  await expect.poll(getResponseOffset).toBeLessThan(48);

  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });
  const responseRow = tree.getByRole('treeitem', {
    name: new RegExp(RegExp.escape(nestedResponse)),
  });

  await expect(responseRow).toHaveAttribute('aria-checked', 'true');
  await expect(responseRow.getByText('response-health-check-liveness.ts', {
    exact: true,
  })).toBeInViewport();
});

test('adds referenced files to the existing selection in the list', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));
  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByRole('treeitem', { name: /^Expand index\.ts\b/ })
    .getByText('index.ts', { exact: true }).click();

  const details = page.getByRole('region', { name: detailsName });
  const rootImport = details.getByRole('button', {
    exact: true,
    name: 'Explore file /health/check-liveness',
  });

  const fileNames = details.getByRole('heading', { level: 6 });
  const header = page.getByRole('group', { name: 'Generated output header' });
  const collapseFiles = page.getByRole('menuitem', { name: 'Collapse all files' });

  await header.click({ button: 'right' });
  await collapseFiles.click();
  await rootImport.click();
  await expect(fileNames).toHaveText([nestedBarrel, 'index.ts']);

  const directory = tree.getByRole('button', {
    exact: true,
    name: 'Collapse ./health/check-liveness',
  });

  await expect(directory).toBeVisible();
  await header.click({ button: 'right' });
  await expect(collapseFiles).toBeDisabled();
  await page.keyboard.press('Escape');

  const reexport = details.getByRole('button', {
    exact: true,
    name: 'Explore file /health/check-liveness/response-health-check-liveness',
  });

  await expect(reexport.locator('svg.lucide-file-output')).toBeVisible();
  await reexport.click();
  await expect(details.getByRole('heading', { exact: true, name: nestedResponse }))
    .toBeInViewport();
  await expect(fileNames).toHaveText([nestedBarrel, nestedResponse, 'index.ts']);
  await expect(tree.getByRole('treeitem', {
    name: /health\/check-liveness\/response-health-check-liveness\.ts/,
  })).toHaveAttribute('aria-checked', 'true');

  await rootImport.click();
  await expect(fileNames).toHaveText([nestedBarrel, nestedResponse, 'index.ts']);
});

test('scrolls back to a referenced file even when it is already selected', async ({
  page,
}) => {
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));
  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByRole('button', { exact: true, name: 'Expand ./items' }).click();
  await tree.getByRole('button', {
    exact: true,
    name: 'Expand ./items/update-item-details',
  }).click();

  const originName = 'response-items-update-item-details.ts';
  const originPath = `items/update-item-details/${originName}`;

  const origin = tree.getByRole('treeitem', {
    name: new RegExp(RegExp.escape(originPath)),
  });

  await origin.getByText(originName, { exact: true }).click();

  const directory = tree.getByRole('button', {
    exact: true,
    name: 'Expand ./items/_common',
  });

  await expect(directory).toBeVisible();

  const details = page.getByRole('region', { name: detailsName });

  const originEditor = details.getByRole('region', {
    exact: true,
    name: `Generated code editor for ${originPath}`,
  });
  const activeLine = originEditor.locator('.active-line-number');

  await originEditor.getByRole('textbox').press('Control+End');
  await expect(activeLine).not.toHaveText('1');

  const referenceLabel = 'Explore file /items/_common/full-item-read-only';
  const reference = originEditor.getByRole('button', {
    exact: true,
    name: referenceLabel,
  });

  await reference.hover();
  await expect(page.getByRole('tooltip', { exact: true, name: referenceLabel }))
    .toBeVisible();
  await reference.click();

  const target = tree.getByRole('treeitem', {
    name: /items\/_common\/full-item-read-only\.ts/,
  });

  await expect(target).toBeInViewport();
  await expect(target).toHaveAttribute('aria-checked', 'true');
  await expect(origin).toHaveAttribute('aria-checked', 'true');
  await expect(activeLine).toHaveText('1');
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    'items/_common/full-item-read-only.ts',
    originPath,
  ]);

  const header = page.getByRole('group', { name: 'Generated output header' });
  const targetLabel = target.getByText('full-item-read-only.ts', { exact: true });

  await header.click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Expand all directories' }).click();
  await targetLabel.hover();
  await page.mouse.wheel(0, 1000);
  await expect(targetLabel).not.toBeInViewport();

  await page.getByRole('button', { exact: true, name: 'Graph' }).click();
  await page.getByRole('button', { exact: true, name: 'List' }).click();
  await expect(targetLabel).not.toBeInViewport();

  await reference.click();
  await expect(targetLabel).toBeInViewport();
  await expect(target).toHaveAttribute('aria-checked', 'true');
  await expect(origin).toHaveAttribute('aria-checked', 'true');
});

test('reveals the activity import in the list after directory selection', async ({
  page,
}) => {
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));
  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });
  const activity = tree.locator('[role="treeitem"][data-node-id="activity"]');

  const target = tree.locator(
    '[role="treeitem"][data-node-id="activity/api-request.ts"]',
  );

  await activity.getByText('activity', { exact: true }).click();
  await activity.getByRole('button', { name: 'Collapse ./activity', exact: true })
    .click();
  await expect(target).toHaveCount(0);

  await getFileCard(page, 'activity/activity-get-api-requests-response.ts')
    .getByRole('button', { name: 'Explore file /activity/api-request', exact: true })
    .click();

  await expect(target).toBeInViewport({ ratio: 1 });
  await expect(target).toHaveAttribute('aria-checked', 'true');
});

test('resolves a directory import to its configured entry file', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--custom-directory-references'));

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByRole('treeitem', { name: /^Expand index\.ts\b/ })
    .getByText('index.ts', { exact: true }).click();

  const details = page.getByRole('region', { name: detailsName });

  await details.getByRole('button', {
    exact: true,
    name: 'Explore file /health/check-liveness',
  }).click();

  const entryFile = 'health/check-liveness/health-check-liveness-response.ts';

  const entryRow = tree.getByRole('treeitem', {
    name: new RegExp(RegExp.escape(entryFile)),
  });

  await expect(entryRow).toHaveAttribute('aria-checked', 'true');
  await expect(details.getByRole('heading', {
    exact: true,
    name: entryFile,
  })).toBeVisible();
});
