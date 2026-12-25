import { getStoryUrl } from '@codegena/util-e2e';
import { expect, type Locator, test } from '@playwright/test';

test('shows tab arrows over the row only while it can scroll', async ({ page }) => {
  await page.goto(getStoryUrl('docs-article-components--overflowing-tabs'));

  const row = page.getByRole('tablist', { name: 'Generated result' });
  const tabs = row.getByRole('tab');
  const arrows = page.locator('.MuiTabScrollButton-root');
  const startArrow = arrows.first();
  const endArrow = arrows.last();
  const panel = page.getByRole('tabpanel');

  await expect(endArrow).toBeVisible();
  await expect(startArrow).toBeHidden();
  expect(await getLeft(tabs.first())).toBe(await getLeft(panel));

  await tabs.nth(3).click();
  await expect(startArrow).toBeVisible();
  await expect(endArrow).toBeVisible();
  expect(await getRight(tabs.nth(3))).toBeLessThanOrEqual(await getLeft(endArrow));

  await tabs.nth(3).press('End');
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  await expect(endArrow).toBeHidden();

  await tabs.last().press('Home');
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await expect(startArrow).toBeHidden();
  await expect.poll(() => getLeft(tabs.first())).toBe(await getLeft(panel));
});

async function getLeft(element: Locator): Promise<number> {
  return element.evaluate((node) => node.getBoundingClientRect().left);
}

async function getRight(element: Locator): Promise<number> {
  return element.evaluate((node) => node.getBoundingClientRect().right);
}
