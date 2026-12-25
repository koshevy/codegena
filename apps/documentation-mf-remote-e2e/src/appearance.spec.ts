import { themeModeStorageKey, writeStoredThemeMode } from '@codegena/ui-theme/theme-mode';
import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect, type Locator, type Page } from '@playwright/test';
import assert from 'node:assert/strict';

test('serves the favicon on the Docs roadmap', async ({ page }) => {
  await page.goto('/roadmap-and-status');

  const favicon = page.locator('head link[rel="icon"]');

  await expect(favicon).toHaveAttribute('href', '/assets/codegena-favicon.svg');

  const icon = await page.request.get('/assets/codegena-favicon.svg');

  await expect(icon).toBeOK();
  expect(icon.headers()['content-type']).toContain('image/svg+xml');
});

test('paints the Comparisons background and preloads Golos before mounting', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });

  const mainScript = Promise.withResolvers<void>();

  await page.route(/\/main(?:\.[\da-f]+)?\.js$/, async (route) => {
    await mainScript.promise;
    await route.continue();
  });

  const heading = page.getByRole('heading', { name: 'Comparisons', exact: true });
  const documentRoot = page.locator('html');
  let startupBackground: string;
  let fontUrl: string;

  try {
    await page.goto('/overview/comparisons', { waitUntil: 'commit' });
    await expect(documentRoot).toHaveAttribute('data-theme', 'dark');

    const preload = page.locator('link[rel="preload"][as="font"][href*="golos-text"]');

    await expect(preload).toHaveAttribute(
      'href', '/assets/ui-theme/golos-text-variable.woff2',
    );
    startupBackground = await documentRoot.evaluate((root) => {
      const surface = root.querySelector('.CodegenaDocumentation') ?? root;

      return getComputedStyle(surface).backgroundColor;
    });
    fontUrl = await preload.evaluate((link: HTMLLinkElement) => link.href);

    await expect.poll(() => page.evaluate((url) => (
      performance.getEntriesByName(url, 'resource').length
    ), fontUrl)).toBe(1);
  }
  finally {
    mainScript.resolve();
  }

  await expect(heading).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', startupBackground);

  const fontLoaded = await page.evaluate(async () => {
    await document.fonts.ready;

    return [...document.fonts].some((font) => (
      font.family.includes('Golos Text')
      && font.status === 'loaded'
      && font.weight === '400 900'
    ));
  });

  expect(fontLoaded).toBe(true);
  expect(await page.evaluate(() => (
    performance.getEntriesByType('resource')
      .map(({ name }) => name)
      .filter((name) => /\/golos-text-.*\.woff2$/.test(name))
  ))).toEqual([fontUrl]);
});

test('paints the Comparisons external-link icon in a square beside the text', async ({
  page,
}) => {
  await page.goto('/overview/comparisons');

  const link = page.getByRole('link', { name: 'openapi-typescript', exact: true });

  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('target', '_blank');

  const icon = await link.evaluate((element) => {
    const style = getComputedStyle(element, '::after');

    return {
      display: style.display,
      height: Number(style.height.replace('px', '')),
      margin: Number(style.marginInlineStart.replace('px', '')),
      mask: style.maskImage,
      width: Number(style.width.replace('px', '')),
    };
  });

  expect(icon.display).toBe('inline-block');
  expect(icon.width).toBeGreaterThan(0);
  expect(icon.height).toEqual(icon.width);
  expect(icon.margin).toBeGreaterThan(0);
  expect(icon.mask).toMatch(/^url\(/);
});

test('shows a styled Literals page after the static Docs preloader', {
  tag: '@docs-build',
}, async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });

  const releaseScripts = Promise.withResolvers<void>();

  await page.route(/\/assets\/js\/main\.[\da-f]+\.js$/, async (route) => {
    await releaseScripts.promise;
    await route.continue();
  });

  const content = page.locator('#__docusaurus');
  const bar = page.getByRole('status', { name: 'Loading documentation' });
  const navbar = content.getByRole('navigation', { name: 'Main', includeHidden: true });

  const sidebarLink = content.getByRole('navigation', {
    name: 'Docs sidebar',
    includeHidden: true,
  }).getByRole('link', { name: 'Why?', exact: true, includeHidden: true });

  try {
    await page.goto('/core-features/json-schema/literals', { waitUntil: 'commit' });
    await expect(bar).toBeVisible();
    await expect(page.locator('script[src="/remoteEntry.js"]')).toHaveCount(0);
    await expect(content).toHaveCSS('opacity', '0');
    await expect(navbar).toHaveCSS('display', 'flex');
    await expect(sidebarLink).toHaveCSS('color', 'rgb(238, 241, 244)');
  }
  finally {
    releaseScripts.resolve();
  }

  await expect(content).toHaveCSS('opacity', '1');
  await expect(bar).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Literals' })).toBeVisible();
  await expect(navbar).toHaveCSS('display', 'flex');
});

test('keeps article heading styles separate from the footer', async ({ page }) => {
  await page.goto('/guide/ui-playground/work-locally');

  const article = page.getByRole('article');
  const graphHeading = article.getByRole('heading', { name: /^Graph viewer/, level: 3 });

  const declarationHeading = article.getByRole('heading', {
    name: /^Declaration types/,
    level: 4,
  });

  const feedback = article.getByRole('complementary', {
    name: 'Help to improve this page',
  });
  const footerHeading = feedback.getByRole('heading', {
    name: 'Help to improve this page',
  });

  await expect(graphHeading).toHaveCSS('font-size', '24px');
  await expect(graphHeading).toHaveCSS('font-weight', '500');
  await expect(declarationHeading).toHaveCSS('font-size', '20px');
  await expect(declarationHeading).toHaveCSS('font-weight', '500');
  await expect(footerHeading).toHaveCSS('font-size', '16px');
});

test('uses Roboto for article paragraphs and alerts', async ({ page }) => {
  await page.goto('/guide/ui-playground/work-locally');

  const article = page.getByRole('article');
  const prose = article.getByText(
    'Everything runs in the browser, you can run it locally.',
    { exact: true },
  );

  const alert = article.getByRole('alert')
    .filter({ hasText: 'The Playground will soon do more' });

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

  await expect(prose).toHaveCSS('font-family', /^"?Roboto"?,/);
  await expect(prose).toHaveCSS('font-size', '16px');
  await expect(alert).toHaveCSS('font-family', /^"?Roboto"?,/);
  await expect(alert).toHaveCSS('font-size', '16px');
  await expect(article.getByRole('heading', { level: 1 })).toHaveCSS(
    'font-family', /^"Golos Text",/,
  );
  await expect(navigation.getByRole('link', { name: 'Codegena home', exact: true }))
    .toHaveCSS('font-family', /^"Golos Text",/);

  const robotoResources = await page.evaluate(async () => {
    await document.fonts.ready;

    return performance.getEntriesByType('resource')
      .filter(({ name }) => name.endsWith('/assets/ui-theme/roboto-latin-variable.woff2'))
      .length;
  });

  expect(robotoResources).toBe(1);
});

async function openAjvFromPlugins(page: Page): Promise<void> {
  await page.goto('/guide/plugins/overview');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)');

  const ajvCard = page.getByRole('article').getByRole('link', {
    name: /^AJV validators/,
  });

  await ajvCard.click();
}

const ajvVisits = process.env['DOCUMENTATION_E2E_SERVER'] === 'production'
  ? [openAjvFromPlugins]
  : [
      (page: Page) => page.goto('/guide/plugins/ajv-validators'),
      (page: Page) => page.reload(),
    ];

test('paints AJV links in light mode on the first client render', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(writeStoredThemeMode, {
    key: themeModeStorageKey,
    mode: 'system' as const,
  });

  const firstPaintColors: string[] = [];

  await page.exposeFunction('recordAjvLinkColor', (color: string) => {
    firstPaintColors.push(color);
  });
  await page.addInitScript(() => {
    const browser = window as Window & { recordAjvLinkColor?: (color: string) => void };

    function sampleLinkColor(): void {
      const link = document.querySelector('article a[href="https://ajv.js.org/"]');

      if (!link) {
        requestAnimationFrame(sampleLinkColor);

        return;
      }

      browser.recordAjvLinkColor?.(getComputedStyle(link).color);
    }

    requestAnimationFrame(sampleLinkColor);
  });

  const ajv = page.getByRole('article').getByRole('link', { name: 'AJV', exact: true });
  const lightLinkColor = 'rgb(23, 102, 97)';

  for (const [index, visit] of ajvVisits.entries()) {
    await visit(page);
    await expect(ajv).toBeVisible();
    await expect(ajv).toHaveCSS('color', lightLinkColor);
    await expect.poll(() => firstPaintColors[index]).toBe(lightLinkColor);
  }
});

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
    .filter({ hasText: 'npx oas3ts --help' });

  const typescript = page.getByRole('region', { name: 'ts code example', exact: true })
    .filter({ hasText: 'import { mkdir, writeFile }' });

  const inlinePath = page.getByRole('article').getByRole('code')
    .filter({ hasText: /^\.\/generated$/ });

  const shellColor = await shell.evaluate((snippet) => getComputedStyle(snippet).color);

  const typescriptColor = await typescript.evaluate((snippet) => (
    getComputedStyle(snippet).color
  ));

  await expect(shell.getByText('npx', { exact: true }))
    .not.toHaveCSS('color', shellColor);
  await expect(typescript.getByText('import', { exact: true }).first())
    .not.toHaveCSS('color', typescriptColor);
  await expect(inlinePath).toHaveCSS('border-top-left-radius', '5.6px');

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

const releaseTitle = 'The first 4.x alpha is ready';

async function expectAuthorLinks(article: Locator, author: Locator): Promise<void> {
  await expect(author).toBeVisible();

  const name = await author.boundingBox();

  assert(name);

  for (const network of ['X', 'LinkedIn']) {
    const link = article.getByRole('link', {
      name: `Alexander Koshevoy on ${network}`,
      exact: true,
    });

    await expect(link).toBeVisible();

    const color = await link.evaluate((element) => getComputedStyle(element).color);
    const icon = await link.boundingBox();

    assert(icon);
    expect(Math.abs(icon.y + icon.height / 2 - name.y - name.height / 2)).toBeLessThan(2);
    await expect(link.locator('svg')).toHaveCSS('fill', color);
  }
}

test('aligns blog previews and keeps author links visible on the post', async ({
  page,
}) => {
  await page.goto('/blog');

  const main = page.getByRole('main');
  const title = main.getByRole('heading', { name: 'Blog', exact: true });
  const heading = page.getByRole('heading', { name: releaseTitle, exact: true });
  const article = main.getByRole('article').filter({ has: heading });
  const author = article.getByRole('link', { name: 'Alexander Koshevoy', exact: true });
  const paragraph = article.getByRole('paragraph').first();

  const readMore = article.getByRole('link', {
    name: `Read more about ${releaseTitle}`,
    exact: true,
  });

  await expect(title).toBeVisible();
  await expect(readMore).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const titleBounds = await title.boundingBox();

  assert(titleBounds);

  for (const element of [
    heading,
    article.locator('time'),
    author,
    paragraph,
    readMore,
  ]) {
    const bounds = await element.boundingBox();

    assert(bounds);
    expect(Math.abs(bounds.x - titleBounds.x)).toBeLessThan(1);
  }

  await expect(paragraph).toHaveCSS('font-family', /^"?Roboto"?,/);
  await expect(paragraph).toHaveCSS('font-size', '16px');

  await expectAuthorLinks(article, author);

  await readMore.click();
  await expect(article.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(paragraph).toHaveCSS('font-family', /^"?Roboto"?,/);
  await expect(paragraph).toHaveCSS('line-height', '25.6px');

  await expectAuthorLinks(article, author);
});

test('highlights the recent blog post on hover and after navigation', {
  tag: '@mouse',
}, async ({ page }) => {
  await page.goto('/blog');

  const sidebar = page.getByRole('navigation', { name: 'Blog recent posts navigation' });
  const post = sidebar.getByRole('link', { name: releaseTitle, exact: true });

  const title = page.getByRole('main').getByRole('link', {
    name: releaseTitle,
    exact: true,
  });

  await expect(post).toBeVisible();

  const accent = await title.evaluate((element) => getComputedStyle(element).color);

  await post.hover();
  await expect(post).toHaveCSS('color', accent);
  await expect(post).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await post.press('Enter');
  await expect(post).toHaveAttribute('aria-current', 'page');
  await page.getByRole('main').hover();
  await expect(post).toHaveCSS('color', accent);
  await expect(post).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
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
  await expect(page.getByRole('article')
    .getByRole('complementary', { name: 'Help to improve this page' })).toBeVisible();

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

test('shows article feedback, the contour background, and the core version', async ({
  page,
}) => {
  await page.goto('/overview/why');

  const article = page.getByRole('article');
  const feedback = article.getByRole('complementary', {
    name: 'Help to improve this page',
  });

  await expect(feedback).toBeVisible();
  await expect(page.getByRole('contentinfo', { name: 'Site footer' })).toHaveCount(0);
  await expect(feedback.getByText(/^Core version: \d+\.\d+\.\d+/)).toBeVisible();
  await expect(feedback.getByRole('link', { name: 'Edit this page' })).toHaveCount(0);
  await expect(feedback.getByRole('link', { name: 'Report a docs issue' }))
    .toHaveAttribute('href', 'https://github.com/koshevy/codegena/issues/new');

  const mask = await feedback.evaluate((panel) => (
    getComputedStyle(panel, '::before').maskImage.match(/^url\("?(.*?)"?\)$/)?.[1]
  ));

  assert(mask, 'The article footer must use the hero contour artwork.');

  const pageUrl = new URL(page.url());
  const artworkUrl = new URL(mask, pageUrl);

  expect(artworkUrl.origin).toBe(pageUrl.origin);
  expect(artworkUrl.pathname).toContain('hero-contours');

  const artwork = await page.request.get(artworkUrl.href);

  expect(artwork.ok()).toBe(true);
  expect(artwork.headers()['content-type']).toContain('image/svg+xml');

  await feedback.getByRole('link', { name: 'Contribute', exact: true }).click();
  await expect(page).toHaveURL('/guide/extend-and-contributing/contribute');
  await expect(page.getByRole('heading', {
    name: 'Contribute to the Codegena',
    level: 1,
  })).toBeVisible();

  await feedback.getByRole('link', { name: 'Get support', exact: true }).click();
  await expect(page).toHaveURL('/contacts');
  await expect(page.getByRole('heading', { name: 'Contacts', level: 1 })).toBeVisible();
});
