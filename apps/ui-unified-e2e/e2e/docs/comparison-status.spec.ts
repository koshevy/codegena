import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test('shows an icon with a text alternative for each status', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-unified-ui-docs-comparison-status--statuses'));

  const statuses = [
    { icon: 'lucide-circle-check', label: 'Supported' },
    { icon: 'lucide-circle-slash', label: 'Incompletely supported' },
    { icon: 'lucide-ban', label: 'Not supported' },
    { icon: 'lucide-bug', label: 'Generation failed' },
  ];

  await Promise.all(statuses.map(({ icon, label }) => (
    expect(
      page.getByRole('img', { exact: true, name: label }).locator(`svg.${icon}`),
    ).toBeVisible()
  )));
});
