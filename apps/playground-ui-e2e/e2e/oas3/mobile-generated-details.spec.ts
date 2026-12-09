import { getStoryUrl, mobileChromiumProject } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test.use(mobileChromiumProject.use);

test('mobile file details keeps the count and scope controls reachable', async ({
  page,
}) => {
  await page.setViewportSize({ height: 780, width: 320 });
  await page.goto(getStoryUrl('codegena-playground--directory-hierarchy'));
  await page.getByRole('button', { name: 'TypeScript', exact: true }).tap();

  const header = page.getByRole('group', { name: 'Generated file details header' });
  const showAll = header.getByRole('button', { name: 'Show all' });
  const showSelected = header.getByRole('button', { name: 'Show selected' });

  const fileCount = header.getByRole('status', {
    exact: true,
    name: '72 generated files shown in Generated file details',
  });

  await showAll.tap();
  await expect(fileCount).toHaveText('72');
  await expect(fileCount).not.toBeInViewport({ ratio: 1 });

  const title = header.getByText('Generated file details', { exact: true });

  await expect(title).toBeVisible();

  const start = await title.evaluate((element) => {
    const { height, width, x, y } = element.getBoundingClientRect();

    return { x: x + width / 2, y: y + height / 2 };
  });
  const touch = await page.context().newCDPSession(page);

  await touch.send('Input.synthesizeScrollGesture', {
    ...start,
    gestureSourceType: 'touch',
    xDistance: -100,
  });
  await touch.detach();

  await expect(fileCount).toBeInViewport({ ratio: 1 });
  await expect(showAll).toBeInViewport({ ratio: 1 });
  await expect(showSelected).toBeInViewport({ ratio: 1 });
});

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
