import { getStoryUrl } from '@codegena/util-e2e';
import { expect, type Page, test } from '@playwright/test';

const origin = 'zero-level.ts';
const unrelatedFile = 'array-min-scalar.ts';
const referredFile = 'first-level.ts';
const importedFile = 'ninth-level.ts';

test.beforeEach(async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--comprehensive'));
  await page.getByRole('button', { exact: true, name: 'List' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByText(origin, { exact: true }).click();
});

async function chooseFileRelations(page: Page, choice: string): Promise<void> {
  const details = page.getByRole('region', { name: 'Generated file details' });
  const relations = details.getByRole('button', {
    exact: true,
    name: `Explore 2 external relations for ${origin}`,
  });

  await expect(relations).toHaveAttribute('aria-expanded', 'false');
  await relations.press('Enter');

  await page.getByRole('menu', { name: 'External relations' })
    .getByRole('menuitem', { exact: true, name: choice }).click();
}

test('Explore with imported files keeps the origin selected', async ({ page }) => {
  await chooseFileRelations(page, 'Explore with 2 imported files');

  const details = page.getByRole('region', { name: 'Generated file details' });

  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    'eighth-level.ts',
    referredFile,
    importedFile,
    origin,
  ]);

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByText(referredFile, { exact: true }).click({ modifiers: ['Shift'] });
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    importedFile,
    origin,
  ]);
});

test('Explore with referred files keeps the previous selection', async ({ page }) => {
  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByText(unrelatedFile, { exact: true }).click({ modifiers: ['Shift'] });
  await chooseFileRelations(page, 'Explore with 1 referred file');

  const details = page.getByRole('region', { name: 'Generated file details' });

  await expect(details.getByRole('heading', {
    exact: true,
    name: referredFile,
  })).toBeVisible();

  await tree.getByText(referredFile, { exact: true }).click({ modifiers: ['Shift'] });
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    unrelatedFile,
    origin,
  ]);
});

test('Explore with all related files switches to Show selected', async ({ page }) => {
  await page.getByRole('button', { exact: true, name: 'Show all' }).click();

  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByText(unrelatedFile, { exact: true }).click();
  await tree.getByText(origin, { exact: true }).click();

  const details = page.getByRole('region', { name: 'Generated file details' });

  await details.getByRole('button', {
    exact: true,
    name: `Explore 2 external relations for ${origin}`,
  }).hover();
  await expect(page.getByRole('tooltip', {
    exact: true,
    name: '2 related files',
  })).toBeVisible();

  await chooseFileRelations(page, 'Explore with all 2 related files');

  const showSelected = page.getByRole('button', { exact: true, name: 'Show selected' });

  await expect(showSelected).toHaveAttribute('aria-pressed', 'true');
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    'eighth-level.ts',
    referredFile,
    importedFile,
    origin,
  ]);
});

test('explores imports directly when there are no references', async ({ page }) => {
  const tree = page.getByRole('tree', { name: 'Generated files' });

  await tree.getByText(importedFile, { exact: true }).click();

  const details = page.getByRole('region', { name: 'Generated file details' });
  const relations = details.getByRole('button', {
    exact: true,
    name: `Explore 2 external relations for ${importedFile}`,
  });
  const tooltipTitle = '2 files linked by imports or re-exports';
  const tooltip = page.getByRole('tooltip', { exact: true, name: tooltipTitle })
    .getByText(tooltipTitle, { exact: true });

  await expect(relations).not.toHaveAttribute('aria-haspopup', 'menu');
  await relations.hover();
  await expect(tooltip).toBeVisible();
  await expect.poll(async () => {
    const [badgeBounds, tooltipBounds] = await Promise.all([
      relations.boundingBox(),
      tooltip.boundingBox(),
    ]);

    if (!badgeBounds || !tooltipBounds) {
      return;
    }

    return Math.round(badgeBounds.y - tooltipBounds.y - tooltipBounds.height);
  }).toBe(4);

  const textLineCount = await tooltip.evaluate((element) => {
    const text = document.createRange();

    text.selectNodeContents(element);

    return text.getClientRects().length;
  });

  expect(textLineCount).toBe(1);

  await relations.press('Enter');
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([
    'eighth-level.ts',
    importedFile,
    origin,
  ]);
});

test('dismisses the relations menu with Escape and restores badge focus', async ({
  page,
}) => {
  const details = page.getByRole('region', { name: 'Generated file details' });
  const badge = details.getByRole('button', {
    exact: true,
    name: `Explore 2 external relations for ${origin}`,
  });

  await badge.focus();
  await expect(badge).toBeFocused();
  await page.keyboard.press('Enter');

  const menu = page.getByRole('menu', { name: 'External relations' });
  const firstChoice = menu.getByRole('menuitem', {
    name: 'Explore with all 2 related files',
  });

  await expect(firstChoice).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(badge).toBeFocused();
  await expect(badge).toHaveAttribute('aria-expanded', 'false');
  await expect(details.getByRole('heading', { level: 6 })).toHaveText([origin]);
});
