import { getStoryUrl, mobileChromiumProject } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test.use(mobileChromiumProject.use);

test('scrolls a themed area on a phone', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-unified-ui-scrolling-themed-scroll-area--light'));

  const area = page.getByRole('region', { name: 'Example scroll area' });

  await expect(area).toBeVisible();
  await expect(page.locator('.os-scrollbar-vertical.os-theme-codegena')).toHaveCount(1);
  await expect(area).toHaveAttribute('data-overlayscrollbars-viewport');
  await area.evaluate((element) => {
    element.scrollTop = 90;
  });
  await expect.poll(() => area.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
});
