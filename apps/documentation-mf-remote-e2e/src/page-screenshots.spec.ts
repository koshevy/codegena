import { themeModeStorageKey, writeStoredThemeMode } from '@codegena/ui-theme/theme-mode';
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

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.addInitScript(writeStoredThemeMode, {
    key: themeModeStorageKey,
    mode: 'system' as const,
  });
});

pages.forEach(({ path, snapshot, title }) => {
  test(`captures the ${title} page`, { tag: '@docs-screenshot' }, async ({ page }) => {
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

test('captures the comparison source and selected result', {
  tag: '@docs-screenshot',
}, async ({ page }) => {
  await page.goto('/overview/comparisons#text-patterns-as-literal-types');

  const tabs = page.getByRole('tablist', { name: 'Text patterns as literal types' });
  const example = page.locator('div:has(> [role="tabpanel"])').filter({ has: tabs });
  const codegena = tabs.getByRole('tab', { name: 'Codegena', exact: true });

  await expect(tabs).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.evaluate(() => document.fonts.ready);

  await expect(example).toHaveScreenshot('comparison-source.png', {
    animations: 'disabled',
    scale: 'css',
  });
  await codegena.click();
  await expect(codegena).toHaveAttribute('aria-selected', 'true');
  await expect(example).toHaveScreenshot('comparison-result.png', {
    animations: 'disabled',
    scale: 'css',
  });
});
