import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { workspaceRoot } from '@nx/devkit';
import { expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

test('opens the CLI graph and searches its declarations after reload', async ({
  page,
}, testInfo) => {
  const schema = testInfo.outputPath('parcel.json');

  await writeFile(schema, JSON.stringify({
    title: 'ParcelTracking', type: 'object',
    properties: { trackingId: { type: 'string' } },
  }));

  // Playwright owns the browser. Deny OS launches to exercise the manual URL.
  const networkPermission = process.allowedNodeEnvironmentFlags.has('--allow-net')
    ? ['--allow-net']
    : [];
  const cli = spawn(process.execPath, [
    '--permission', '--allow-fs-read=*', '--allow-fs-write=*', ...networkPermission,
    join(workspaceRoot, 'dist/oas3ts/cli.esm.js'),
    'graph', schema, '--format=web',
  ], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, NO_COLOR: '1' } });
  const closed = once(cli, 'close');
  const lines = createInterface({ input: cli.stderr });
  const ready = Promise.withResolvers<string>();
  const diagnostics: string[] = [];
  const conversions: string[] = [];

  lines.on('line', (line: string) => {
    diagnostics.push(line);

    if (/^http:\/\/127\.0\.0\.1:\d+$/.test(line)) ready.resolve(line);
  });
  lines.once('close', () => ready.reject(new Error(diagnostics.join('\n'))));
  page.on('request', (request) => {
    const url = new URL(request.url());

    if (request.method() === 'POST' && url.pathname === '/api/specification') {
      conversions.push(request.url());
    }
  });

  async function expectFormattedSource(): Promise<void> {
    if (testInfo.project.use.isMobile) {
      await page.getByRole('button', { name: 'JSON Schema', exact: true }).click();
    }

    const editor = page.locator('.monaco-editor').filter({
      has: page.getByRole('textbox', { name: 'Source schema code editor' }),
    });
    const sourceLines = editor.locator('.view-line');

    await expect(sourceLines.first()).toHaveText('{');
    await expect(sourceLines.nth(1)).toHaveText(/^\s{2}"title":\s"ParcelTracking",$/);
  }

  async function findParcel(): Promise<void> {
    const searchButton = page.getByRole('button', {
      name: 'Search in files and directories',
    });

    await expect(searchButton).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Example specifications' }))
      .toHaveCount(0);
    await searchButton.click();
    await page.getByRole('combobox').fill('ParcelTracking');

    const declaration = page.getByRole('option', { name: /^ParcelTracking\b/ }).first();

    await expect(declaration).toBeVisible();
    await declaration.click();
  }

  try {
    await page.goto(await ready.promise);
    await expect.poll(() => diagnostics).toContain(
      'Could not open a browser. Open the URL above manually.',
    );
    await expectFormattedSource();
    await findParcel();
    await page.reload();
    await findParcel();
    expect(conversions).toEqual([]);
  }
  finally {
    cli.kill('SIGTERM');
    await closed;
  }
});
