import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect } from '@playwright/test';
import assert from 'node:assert/strict';

test('uses the keyboard in the desktop sidebar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });
  const tools = sidebar.getByRole('button', { name: 'Tools', exact: true });
  const playground = sidebar.getByRole('link', {
    name: 'Playground standalone',
    exact: true,
  });

  await expect(tools).toHaveAttribute('aria-expanded', 'false');
  await expect(playground).toBeHidden();
  await tools.press('Enter');
  await expect(tools).toHaveAttribute('aria-expanded', 'true');
  await expect(playground).toBeVisible();
  await tools.press('Space');
  await expect(tools).toHaveAttribute('aria-expanded', 'false');
  await expect(playground).toBeHidden();
  await tools.press('Enter');
  await expect(playground).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(playground).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/guide/tools/playground-standalone');
  await expect(page.getByRole('heading', { name: 'Playground standalone', level: 1 }))
    .toBeVisible();
  await expect(tools).toHaveAttribute('aria-expanded', 'true');
  await expect(playground).toHaveAttribute('aria-current', 'page');
});

test('follows nested links in the narrow navigation menu', async ({
  page,
}) => {
  const viewport = page.viewportSize();

  assert(viewport, 'This journey requires a configured browser viewport.');

  await page.setViewportSize({ ...viewport, width: Math.min(viewport.width, 900) });
  await page.goto('/');

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });
  const toggle = navigation.getByRole('button', { name: 'Toggle navigation bar' });

  await toggle.click();

  const cli = navigation.getByRole('link', { name: 'CLI', exact: true });

  await expect(cli).toBeInViewport();
  await cli.click();
  await expect(page.getByRole('heading', { name: 'CLI', level: 1 })).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();

  const plugins = navigation.getByRole('button', { name: 'Plugins', exact: true });
  const validators = navigation.getByRole('link', {
    name: 'AJV validators',
    exact: true,
  });

  await expect(plugins).toHaveAttribute('aria-expanded', 'false');
  await expect(validators).toBeHidden();
  await plugins.click();
  await expect(plugins).toHaveAttribute('aria-expanded', 'true');
  await validators.click();
  await expect(page.getByRole('heading', { name: 'AJV validators', level: 1 }))
    .toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await navigation.getByRole('button', { name: 'Tools', exact: true }).click();
  await navigation.getByRole('link', { name: 'Plugin for Codex, Soon' }).click();
  await expect(page).toHaveURL('/guide/tools/plugin-for-codex');
  await expect(page.getByRole('heading', { name: 'Plugin for Codex', level: 1 }))
    .toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await navigation.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('heading', {
    name: 'Codegena documentation', level: 1,
  })).toBeVisible();
});

test('returns home from a nested breadcrumb and restores the trail with Back', async ({
  page,
}) => {
  const articlePath = '/guide/extend-and-contributing/create-own-plugin';

  await page.goto(articlePath);

  const articleUrl = page.url();
  const breadcrumbs = page.getByRole('navigation', { name: 'Breadcrumbs' });
  const trail = ['Home', 'Guide', 'Extend and contributing', 'Create own plugin'];
  const parent = breadcrumbs.getByText('Extend and contributing', { exact: true });
  const current = breadcrumbs.getByText('Create own plugin', { exact: true });
  const home = breadcrumbs.getByRole('link', { name: 'Home', exact: true });

  await expect(breadcrumbs.getByRole('listitem')).toHaveText(trail);
  await expect(breadcrumbs.getByRole('link')).toHaveCount(1);
  await expect(current).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect.poll(async () => {
    const [parentColor, currentColor] = await Promise.all([
      parent.evaluate((item) => getComputedStyle(item).color),
      current.evaluate((item) => getComputedStyle(item).color),
    ]);

    return currentColor === parentColor;
  }).toBe(true);
  await home.click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Codegena documentation', level: 1 }))
    .toBeVisible();
  await expect(breadcrumbs).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL(articleUrl);
  await expect(breadcrumbs.getByRole('listitem')).toHaveText(trail);
});
