import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect, type Locator } from '@playwright/test';
import assert from 'node:assert/strict';

async function expectSidebarIconAligned(
  category: Locator,
  article: Locator,
): Promise<void> {
  const labelLeft = await category.evaluate((link) => {
    const text = document.createRange();

    text.selectNodeContents(link);

    return text.getBoundingClientRect().left;
  });
  const {
    iconLeft,
    iconWidth,
  } = await article.evaluate((link) => {
    const { paddingLeft } = getComputedStyle(link);
    const { width } = getComputedStyle(link, '::before');

    return {
      iconLeft: link.getBoundingClientRect().left + Number(paddingLeft.replace('px', '')),
      iconWidth: Number(width.replace('px', '')),
    };
  });

  expect(iconWidth).toBeGreaterThan(0);
  expect(Math.abs(labelLeft - iconLeft)).toBeLessThan(1);
}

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
  await expectSidebarIconAligned(tools, playground);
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

  const cliPath = '/guide/cli';
  const cli = navigation.getByRole('link', { name: 'CLI', exact: true })
    .and(navigation.locator(`[href="${cliPath}"]`));

  await cli.click();
  await expect(page).toHaveURL(cliPath);
  await expect(page.getByRole('heading', { name: 'CLI', level: 1 })).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();

  const plugins = navigation.getByRole('button', { name: 'Plugins', exact: true });
  const validators = navigation.getByRole('link', {
    name: 'AJV validators plugin',
    exact: true,
  });

  await expect(plugins).toHaveAttribute('aria-expanded', 'false');
  await expect(validators).toBeHidden();
  await plugins.click();
  await expect(plugins).toHaveAttribute('aria-expanded', 'true');
  await expect(validators).toBeVisible();
  await expectSidebarIconAligned(plugins, validators);
  await validators.click();
  await expect(page.getByRole('heading', { name: 'AJV validators plugin', level: 1 }))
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
    name: 'Codegena Documentation', level: 1,
  })).toBeVisible();
});

test('opens llms.txt from Overview in a new tab', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

  await navigation.getByRole('button', { name: 'Toggle navigation bar' }).click();

  const overview = navigation.getByRole('listitem').filter({
    has: page.getByText('Overview', { exact: true }),
  });
  const link = overview.getByRole('link', { name: /^llms\.txt/ });

  await expect(link).toHaveAttribute('href', '/llms.txt');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link.locator('svg')).toHaveCSS('mask-image', /lucide-square-arrow/);

  const leadingIcon = await link.evaluate((element) => (
    getComputedStyle(element, '::before').maskImage
  ));

  expect(leadingIcon).toContain('lucide-brain-circuit');

  const [tab] = await Promise.all([
    page.waitForEvent('popup'),
    link.click(),
  ]);

  await expect(tab).toHaveURL('/llms.txt');
  await expect(tab.locator('body')).toContainText('# Codegena');
  await tab.close();
});

test('returns home from a nested breadcrumb and restores the trail with Back', async ({
  page,
}) => {
  const articlePath = '/guide/extend-and-contributing/create-own-plugin';

  await page.goto(articlePath);

  const articleUrl = page.url();
  const breadcrumbs = page.getByRole('navigation', { name: 'Breadcrumbs' });
  const trail = ['Home', 'Guide', 'Extend and contribute', 'Create own plugin'];
  const parent = breadcrumbs.getByText('Extend and contribute', { exact: true });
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
  await expect(page.getByRole('heading', { name: 'Codegena Documentation', level: 1 }))
    .toBeVisible();
  await expect(breadcrumbs).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL(articleUrl);
  await expect(breadcrumbs.getByRole('listitem')).toHaveText(trail);
});
