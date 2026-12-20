import { expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    snapshot: 'docs-home.png',
    title: 'Codegena Documentation',
  },
  {
    path: '/overview/promising-areas',
    snapshot: 'promising-areas.png',
    title: 'Promising areas',
  },
  {
    path: '/guide/ui-playground/work-locally',
    snapshot: 'work-locally.png',
    title: 'Work locally',
  },
];

pages.forEach(({ path, snapshot, title }) => {
  test(`captures the ${title} page`, { tag: '@docs-screenshot' }, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('codegena:theme', 'system'));
    await page.goto(path);
    await expect(page.getByRole('heading', { name: title, level: 1, exact: true }))
      .toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot(snapshot, {
      animations: 'disabled',
      scale: 'css',
    });
  });
});
