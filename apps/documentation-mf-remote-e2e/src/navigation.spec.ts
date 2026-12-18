import { swipeTouch, testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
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
    name: 'Plugin for Codex, Soon',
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

  await expect(page).toHaveURL('/guide/tools/plugin-for-codex');
  await expect(page.getByRole('heading', { name: 'Plugin for Codex', level: 1 }))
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
    name: 'AJV validators plugin, Ready',
    exact: true,
  });

  await expect(plugins).toHaveAttribute('aria-expanded', 'false');
  await expect(validators).toBeHidden();
  await plugins.click();
  await expect(plugins).toHaveAttribute('aria-expanded', 'true');
  await expect(validators).toBeVisible();
  await expectSidebarIconAligned(plugins, validators);
  await validators.click();
  await expect(page.getByRole('heading', {
    name: 'AJV precompiled validators plugin',
    level: 1,
  }))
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

test('jumps from the roadmap to the YAML comparison in place', async ({ page }) => {
  await page.goto('/roadmap-and-status');

  const roadmapUrl = page.url();

  const roadmap = page.getByRole('figure', { name: 'Codegena roadmap' });
  const yamlInput = roadmap.getByRole('link', {
    name: 'YAML input (simple)',
    exact: true,
  });

  const groupName = 'OpenAPI 3 generator gaps';
  const collapse = roadmap.getByRole('button', { name: `Collapse ${groupName}` });
  const expand = roadmap.getByRole('button', { name: `Expand ${groupName}` });

  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await collapse.press('Enter');
  await expect(expand).toHaveAttribute('aria-expanded', 'false');
  await expect(yamlInput).toBeHidden();

  await expand.press('Space');
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await expect(yamlInput).toBeInViewport();

  const timeOrigin = await page.evaluate(() => performance.timeOrigin);

  await yamlInput.click();

  await expect(page).toHaveURL('/overview/comparisons#source-aware-result-for-yaml');
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin);

  await expect(page.getByRole('heading', {
    level: 3,
    name: /^Source-aware result for YAML/,
  })).toBeInViewport();

  await page.goBack();
  await expect(page).toHaveURL(roadmapUrl);
  await expect(yamlInput).toBeVisible();
});

test('resizes the roadmap task list @mouse', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/roadmap-and-status');

  const roadmap = page.getByRole('figure', { name: 'Codegena roadmap' });
  const divider = roadmap.locator('.wx-resizer-left');
  const date = roadmap.getByRole('columnheader', { name: 'Date', exact: true });

  const yamlInput = roadmap.getByRole('link', {
    name: 'YAML input (simple)',
    exact: true,
  });

  await yamlInput.scrollIntoViewIfNeeded();
  await expect(date).toBeInViewport();

  const [dividerBounds, rowBounds] = await Promise.all([
    divider.boundingBox(),
    yamlInput.boundingBox(),
  ]);

  assert(dividerBounds && rowBounds, 'The roadmap divider and task must be visible.');

  const start = {
    x: dividerBounds.x + dividerBounds.width / 2,
    y: rowBounds.y + rowBounds.height / 2,
  };

  const distance = 160;
  const readDateX = (): Promise<number> => date.evaluate((cell) => (
    cell.getBoundingClientRect().left
  ));
  const dateX = await readDateX();

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - distance, start.y, { steps: 8 });
  await page.mouse.up();

  await expect.poll(readDateX).toBeCloseTo(dateX - distance, 0);
  await expect(date).toBeInViewport();
  await expect(roadmap.getByText('September', { exact: true })).toBeInViewport();
});

test('scrolls the roadmap timeline and page @mouse', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/roadmap-and-status');

  const roadmap = page.getByRole('figure', { name: 'Codegena roadmap' });
  const yamlBar = roadmap.getByRole('img', { name: 'YAML input (simple)', exact: true });

  await yamlBar.hover();
  await expect(page.getByRole('tooltip')).toContainText('YAML input (simple)');

  const september = roadmap.getByText('September', { exact: true });

  await september.hover();
  await page.mouse.wheel(650, 0);
  await expect(september).not.toBeInViewport();

  const april = roadmap.getByText('April', { exact: true });

  await expect(april).toBeInViewport();
  await april.hover();

  const scrollPosition = await page.evaluate(() => window.scrollY);

  await page.mouse.wheel(0, 360);
  await expect.poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(scrollPosition);
});

test('swipes the roadmap to reach the dates @touch', async ({ page }) => {
  await page.goto('/roadmap-and-status');

  const roadmap = page.getByRole('figure', { name: 'Codegena roadmap' });
  const yamlInput = roadmap.getByRole('link', {
    name: 'YAML input (simple)',
    exact: true,
  });

  const date = roadmap.getByRole('columnheader', { name: 'Date', exact: true });

  await yamlInput.scrollIntoViewIfNeeded();
  await expect(date).not.toBeInViewport();

  const start = await yamlInput.evaluate((element) => {
    const { height, top } = element.getBoundingClientRect();

    return { x: window.innerWidth * 0.8, y: top + height / 2 };
  });

  await swipeTouch(page, start, { x: -225, y: 0 });

  await expect(date).toBeInViewport();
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
