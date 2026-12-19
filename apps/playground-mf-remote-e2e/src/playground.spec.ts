import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

test('uses the landing favicon and links the desktop Codegena wordmark', async ({
  isMobile,
  page,
}) => {
  await page.goto('/');

  const toolbar = page.getByRole('group', { name: 'Playground toolbar' });

  await expect(toolbar).toBeVisible();
  await expect(toolbar.getByRole('img', { name: 'Codegena wordmark' }))
    .toBeVisible({ visible: !isMobile });

  const favicon = '/assets/codegena-favicon.svg';

  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', favicon);
  await expect(await page.request.get(favicon)).toBeOK();

  const wordmark = toolbar.getByRole('link', { name: 'Codegena home' });

  if (isMobile) {
    await expect(wordmark).toHaveCount(0);
    await expect(toolbar.getByRole('group', { name: 'Playground panel' })).toBeVisible();
  }
  else {
    await expect(wordmark).toHaveAttribute('href', 'https://codegena.dev/');
  }
});

test('loads a local specification and searches through the virtual API', async ({
  page,
}) => {
  const specUrl = encodeURIComponent('/specifications/one-password.json');

  await page.goto(`/playground/${specUrl}`);
  await page.getByRole('button', { name: 'Search in files and directories' }).click();

  const search = page.getByRole('combobox');

  await expect(search).toBeFocused();
  await expect(page.getByRole('option').first()).toBeVisible();

  const result = page.waitForResponse((candidate) => {
    const request = candidate.request();
    const input: unknown = request.postDataJSON();

    return candidate.url().endsWith('/api/graph-search')
      && request.method() === 'POST'
      && typeof input === 'object'
      && input !== null
      && 'query' in input
      && input.query === 'ApiRequest';
  });

  await search.fill('ApiRequest');

  const response = await result;

  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.getByRole('option', { name: /^ApiRequest\b/ })).toBeVisible();
  await search.press('Escape');
  await expect(page.getByRole('link', { name: /^(Account schema|1Password)$/ }))
    .toHaveCount(0);

  const documentHeight = await page.evaluate(() => document.documentElement.scrollHeight);

  expect(documentHeight).toBeLessThanOrEqual(page.viewportSize()?.height ?? 0);
});

test('opens the default Account specification without an example bar', async ({
  context,
  page,
}) => {
  const download = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();

  await context.route('**/services/specification-converter*.js', async (route) => {
    download.resolve();
    await resume.promise;
    await route.continue();
  }, { times: 1 });

  const examples = page.getByRole('navigation', { name: 'Example specifications' });

  try {
    await page.goto('/');
    await download.promise;
    await expect(page.getByRole('status', { name: 'Specification is converting' }))
      .toBeVisible();
    await expect(examples).toHaveCount(0);
  }
  finally {
    resume.resolve();
  }

  await expect(page.getByRole('button', { name: 'Search in files and directories' }))
    .toBeVisible();
  await expect(page).toHaveURL(/account\.schema\.jsonc$/);
  await expect(examples).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^(Account schema|1Password)$/ }))
    .toHaveCount(0);
});

test('uses the conversion filename to display a same-origin YAML specification', async ({
  context,
  isMobile,
  page,
}) => {
  const specUrl = '/specifications/parcel.yaml';
  const fixture = await readFile(join(__dirname, '__fixtures__', 'parcel.yaml'));

  await context.route(`**${specUrl}`, (route) => route.fulfill({
    body: fixture,
    contentType: 'application/yaml',
  }));
  await page.goto(`/playground/${encodeURIComponent(specUrl)}`);

  if (isMobile) {
    await page.getByRole('button', { name: 'YAML', exact: true }).click();
  }

  const source = page.locator('.Playground__source');
  const sourceEditor = source.locator('.monaco-editor');

  await expect(source.getByText('YAML', { exact: true })).toBeVisible();
  await expect(sourceEditor.getByRole('textbox', { name: 'Source schema code editor' }))
    .toBeAttached();
  await expect(sourceEditor.locator('.view-line').first())
    .toHaveText('title: ParcelTracking');
  await expect(page.getByRole('button', { name: 'Copy whole schema' })).toBeVisible();
});

test('rejects a foreign specification URL', async ({ page }) => {
  const specUrl = encodeURIComponent('https://foreign.test/schema.json');

  await page.goto(`/playground/${specUrl}`);
  await expect(page.getByRole('alert')).toContainText('same-origin');
});
