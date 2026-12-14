import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect } from '@playwright/test';
import assert from 'node:assert/strict';

test('renders React components and switches tabs inside an MDX article', async ({
  page,
}) => {
  await page.goto('/core-features/json-schema/literals');

  const callout = page.getByRole('alert')
    .filter({ hasText: 'Runtime validation comes from plugins' });

  await expect(callout).toBeVisible();

  const tabs = page.getByRole('tablist', {
    name: 'Source JSON Schema and Generated TypeScript',
  }).first();
  const schema = tabs.getByRole('tab', { name: 'Source JSON Schema', exact: true });
  const generated = tabs.getByRole('tab', { name: 'Generated TypeScript', exact: true });
  const panel = page.getByRole('tabpanel').first();

  await expect(schema).toHaveAttribute('aria-selected', 'true');
  await schema.press('ArrowRight');
  await expect(generated).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toContainText('export type DefaultChannel');
  await schema.click();
  await expect(panel).toContainText('"DefaultChannel":');
});

test('formats shell and TypeScript snippets for reading', async ({ page }) => {
  await page.goto('/guide/get-started');

  const shell = page.getByRole('region', { name: 'sh code example', exact: true })
    .filter({ hasText: 'npx oas3ts@4 --help' });

  const typescript = page.getByRole('region', { name: 'ts code example', exact: true })
    .filter({ hasText: 'import { mkdir, writeFile }' });

  const inlineCommand = page.getByRole('main').getByRole('code')
    .filter({ hasText: /^graph$/ }).filter({ visible: true }).first();

  const shellColor = await shell.evaluate((snippet) => getComputedStyle(snippet).color);

  const typescriptColor = await typescript.evaluate((snippet) => (
    getComputedStyle(snippet).color
  ));

  await expect(shell.getByText('npx', { exact: true }))
    .not.toHaveCSS('color', shellColor);
  await expect(typescript.getByText('import', { exact: true }).first())
    .not.toHaveCSS('color', typescriptColor);
  await expect(inlineCommand).toHaveCSS('border-top-left-radius', '5.6px');

  const editors = [shell, typescript] as const;

  for (const snippet of editors) {
    await expect(snippet).toHaveCSS('padding', '16px');
    await expect(snippet.locator('[data-line]').first())
      .toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }

  const lineNumberLabels = await Promise.all(editors.map(async (snippet) => (
    snippet.locator('[data-line]').first().evaluate((row) => (
      getComputedStyle(row, '::before').content
    ))
  )));

  expect(lineNumberLabels).toEqual(['""', '"1" / ""']);
});

test('shares inline code styles with alerts and leaves code blocks unshadowed', async ({
  page,
}) => {
  await page.goto('/guide/get-started');

  const article = page.getByRole('article');
  const inline = article.getByRole('link', { name: 'llms.txt', exact: true })
    .getByRole('code');

  const insideAlert = article.getByRole('alert').getByRole('code')
    .filter({ hasText: /^llms\.txt$/ });

  const block = article.locator('pre > code').first();

  const properties = [
    'background-color', 'border-radius', 'color', 'font-family', 'padding',
  ];

  for (const property of properties) {
    const value = await inline.evaluate((element, name) => (
      getComputedStyle(element).getPropertyValue(name)
    ), property);

    await expect(insideAlert).toHaveCSS(property, value);
  }

  const divider = await inline.evaluate((element) => {
    const { style } = document.createElement('span');

    style.color = getComputedStyle(element).getPropertyValue('--ifm-toc-border-color');

    return style.color;
  });

  const shadow = 'rgba(0, 0, 0, 0.2) 0px 0px 1.5px 0px';

  await expect(inline).toHaveCSS('background-color', divider);
  await expect(inline).toHaveCSS('box-shadow', shadow);
  await expect(insideAlert).toHaveCSS('box-shadow', shadow);
  await expect(block).toHaveCSS('box-shadow', 'none');
});

test('keeps list spacing inside a docs alert compact', async ({ page }) => {
  await page.goto('/core-features/openapi/matrix-types');

  const warning = page.getByRole('alert').filter({ hasText: 'Similar bodies.' });
  const items = warning.getByRole('listitem');

  await expect(items).toHaveCount(2);

  const [alert, firstItem, lastItem] = await Promise.all([
    warning.boundingBox(), items.first().boundingBox(), items.last().boundingBox(),
  ]);

  assert(alert && firstItem && lastItem, 'The warning list should be visible.');

  const topSpace = firstItem.y - alert.y;
  const bottomSpace = alert.y + alert.height - lastItem.y - lastItem.height;

  expect(topSpace).toBeLessThan(20);
  expect(bottomSpace).toBeLessThan(20);
});

test('fills the transparent header after scrolling one rem', async ({ page }) => {
  await page.goto('/guide/get-started');

  const header = page.getByRole('navigation', { name: 'Main', exact: true });
  const transparent = 'rgba(0, 0, 0, 0)';

  const threshold = await page.locator('html').evaluate((root) => (
    Number(getComputedStyle(root).fontSize.replace('px', ''))
  ));

  await expect(header).toHaveCSS('background-color', transparent);
  await expect(header)
    .toHaveCSS('transition-property', 'background-color, border-bottom-color');
  await page.mouse.wheel(0, threshold - 1);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(threshold - 1);
  await expect(header).toHaveCSS('background-color', transparent);
  await page.mouse.wheel(0, 1);
  await expect(header).not.toHaveCSS('background-color', transparent);
  await page.mouse.wheel(0, -threshold);
  await expect(header).toHaveCSS('background-color', transparent);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(header).toHaveCSS('transition-duration', '0s');
});

test('aligns the header and article layout on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');

  const header = page.getByRole('navigation', { name: 'Main', exact: true })
    .locator('.navbar__inner');
  const content = page.locator('.main-wrapper');
  const sidebar = page.getByRole('complementary').filter({
    has: page.getByRole('navigation', { name: 'Docs sidebar' }),
  });

  await expect(header).toHaveCSS('width', '1376px');
  await expect(content).toHaveCSS('width', '1376px');
  await expect(sidebar).toHaveCSS('border-right-width', '0px');

  const availableWidth = await page.locator('html').evaluate((root) => root.clientWidth);
  const centeredLeft = (availableWidth - 1376) / 2;

  const headerBounds = await header.boundingBox();
  const contentBounds = await content.boundingBox();

  expect(headerBounds?.x).toBe(centeredLeft);
  expect(contentBounds?.x).toBe(centeredLeft);
});

test('keeps the shared editor, branding, and footer in the selected theme', async ({
  page,
}) => {
  const externalEditorRequests: string[] = [];

  page.on('request', (request) => {
    const url = new URL(request.url());
    const isEditorCdn = /cdn|unpkg|jsdelivr/.test(url.hostname);

    if (isEditorCdn) {
      externalEditorRequests.push(request.url());
    }
  });

  await page.goto('/core-features/output/fidelity-options');

  const editor = page.getByRole('region', { name: 'typescript code example' });

  await expect(editor).toBeVisible();
  await expect(editor.locator('[data-token="keyword"]').first()).toBeVisible();
  await expect(editor.locator('.monaco-editor')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Main', exact: true })
    .getByRole('link', { name: 'Codegena home' })).toBeVisible();
  await expect(page.getByRole('contentinfo', { name: 'Site footer' })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });
  const themeToggle = navigation.getByRole('button', { name: /^Theme:/ });

  await themeToggle.click();
  await page.getByRole('menuitemradio', { name: 'Light', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await themeToggle.click();
  await page.getByRole('menuitemradio', { name: 'Dark', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(editor.locator('[data-token="keyword"]').first()).toBeVisible();
  expect(externalEditorRequests).toEqual([]);
});

test('navigates between partitions from the shared footer', async ({ page }) => {
  await page.goto('/');

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });

  await footer.getByRole('link', { name: 'Terms of use', exact: true }).click();
  await expect(page).toHaveURL('/quality/terms-of-use');
  await expect(page.getByRole('heading', { name: 'Terms of use', level: 1 }))
    .toBeVisible();

  const investors = 'For investors and sponsors';

  await footer.getByRole('link', { name: investors, exact: true }).click();
  await expect(page).toHaveURL('/for-investors-and-sponsors');
  await expect(page.getByRole('heading', { name: investors, level: 1 })).toBeVisible();
});
