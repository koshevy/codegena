import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test('expands and collapses FAQ answers independently', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-unified-ui-docs-faq--questions'));

  const firstQuestion = page.getByRole('button', {
    name: 'Does generation need an AI model?',
  });
  const secondQuestion = page.getByRole('button', {
    name: 'Can Codegena run in a browser?',
  });
  const firstAnswer = page.getByRole('region', {
    name: 'Does generation need an AI model?',
  });
  const secondAnswer = page.getByRole('region', {
    name: 'Can Codegena run in a browser?',
  });

  await expect(firstQuestion).toHaveAttribute('aria-expanded', 'false');
  await expect(firstAnswer).toBeHidden();

  await firstQuestion.press('Enter');
  await expect(firstQuestion).toHaveAttribute('aria-expanded', 'true');
  await expect(firstAnswer).toContainText('Schema conversion is deterministic.');
  await expect(firstAnswer).toBeVisible();

  await secondQuestion.click();
  await expect(secondAnswer).toContainText('The Playground converts schemas');
  await expect(secondAnswer).toBeVisible();
  await expect(firstAnswer).toBeVisible();

  await firstQuestion.click();
  await expect(firstAnswer).toBeHidden();
  await expect(secondAnswer).toBeVisible();
});
