import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { workspaceRoot } from '@nx/devkit';
import { expect, type Page } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

async function withCliGraph(
  page: Page,
  schema: string,
  verifyGraph: (diagnostics: string[]) => Promise<void>,
): Promise<void> {
  // Playwright owns the browser. Deny OS launches to exercise the manual URL.
  const networkPermission = process.allowedNodeEnvironmentFlags.has('--allow-net')
    ? ['--allow-net']
    : [];
  const cli = spawn(process.execPath, [
    '--permission', '--allow-fs-read=*', '--allow-fs-write=*', ...networkPermission,
    join(workspaceRoot, 'dist/oas3ts/cli.esm.js'),
    'graph', schema, '--format=web', '--port=0',
    '--plugins=@codegena-preview/oas3-typescript-plugin-ajv',
  ], {
    stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...process.env, NO_COLOR: '1' },
  });

  const closed = once(cli, 'close');
  const lines = createInterface({ input: cli.stderr });
  const ready = Promise.withResolvers<string>();
  const diagnostics: string[] = [];

  lines.on('line', (line: string) => {
    diagnostics.push(line);

    if (/^http:\/\/127\.0\.0\.1:\d+$/.test(line)) {
      ready.resolve(line);
    }
  });
  lines.once('close', () => ready.reject(new Error(diagnostics.join('\n'))));

  try {
    await page.goto(await ready.promise);
    await verifyGraph(diagnostics);
  }
  finally {
    try {
      await page.close();
    }
    finally {
      cli.kill('SIGTERM');
      await closed;
    }
  }
}

async function openGeneratedCode(page: Page, isMobile: boolean): Promise<void> {
  if (isMobile) {
    await page.getByRole('button', { name: 'TypeScript', exact: true }).click();
  }
}

test('opens a legacy CLI graph and searches its declarations after reload', async ({
  context,
  page,
  isMobile,
}, testInfo) => {
  const schema = testInfo.outputPath('parcel.json');
  const conversions: string[] = [];
  let didServeLegacySnapshot = false;

  await context.route('**/tmp/*.json', async (route) => {
    const response = await route.fetch();
    const payload: unknown = await response.json();

    if (!payload || typeof payload !== 'object' || !('sourceFileId' in payload)) {
      throw new Error('Expected a current Playground graph snapshot.');
    }

    const { sourceFileId: _sourceFileId, ...legacySnapshot } = payload;

    didServeLegacySnapshot = true;
    await route.fulfill({ response, json: legacySnapshot });
  });

  await writeFile(schema, JSON.stringify({
    title: 'ParcelTracking', type: 'object',
    properties: { trackingId: { type: 'string' } },
  }));

  page.on('request', (request) => {
    const url = new URL(request.url());

    if (request.method() === 'POST' && url.pathname === '/api/specification') {
      conversions.push(request.url());
    }
  });

  async function expectFormattedSource(): Promise<void> {
    if (isMobile) {
      await page.getByRole('button', { name: 'JSON Schema', exact: true }).click();
    }

    const editor = page.locator('.monaco-editor').filter({
      has: page.getByRole('textbox', { name: 'Source schema code editor' }),
    });
    const sourceLines = editor.locator('.view-line');

    await expect(sourceLines.first()).toHaveText('{');
    await expect(sourceLines.nth(1)).toHaveText(/^\s{2}"title":\s"ParcelTracking",$/);
  }

  async function findDeclaration(name: string): Promise<void> {
    const searchButton = page.getByRole('button', {
      name: 'Search in files and directories',
    });

    await expect(searchButton).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Example specifications' }))
      .toHaveCount(0);
    await searchButton.click();
    await page.getByRole('combobox').fill(name);

    const declaration = page.getByRole('option').filter({
      has: page.getByText(name, { exact: true }),
    }).first();

    await expect(declaration).toBeVisible();
    await declaration.click();
  }

  await withCliGraph(page, schema, async (diagnostics) => {
    await expect.poll(() => diagnostics).toContain(
      'Could not open a browser. Open the URL above manually.',
    );
    await expectFormattedSource();
    expect(didServeLegacySnapshot).toBe(true);
    await findDeclaration('ParcelTracking');
    await page.reload();
    await findDeclaration('isParcelTracking');

    await openGeneratedCode(page, isMobile);

    const glyph = page.getByRole('button', {
      name: 'Reveal isParcelTracking in source schema at line 1',
    });

    await expect(glyph).toBeVisible();
    await glyph.click();
    await expect(page.locator('.Playground__source .line-numbers.active-line-number'))
      .toHaveText('1');

    expect(conversions).toEqual([]);
  });
});

test('opens the CLI YAML graph with its syntax and source coordinates', async ({
  page,
  isMobile,
}) => {
  const schema = join(__dirname, '__fixtures__', 'parcel.yaml');

  await withCliGraph(page, schema, async () => {
    if (isMobile) {
      await page.getByRole('button', { name: 'YAML', exact: true }).click();
    }

    const source = page.locator('.Playground__source');
    const sourceEditor = source.locator('.monaco-editor');

    await expect(source.getByText('YAML', { exact: true })).toBeVisible();
    await expect(sourceEditor.locator('.view-line').first())
      .toHaveText('title: ParcelTracking');
    await expect(sourceEditor.getByText('trackingId', { exact: true })).toBeVisible();
    await expect(sourceEditor.getByRole('button', {
      name: 'Reveal generated declarations for line 1',
      exact: true,
    })).toBeVisible();
  });
});

test('opens Glide jobs from the CLI graph as a barrel file', async ({
  page,
  isMobile,
}) => {
  const specification = await readFile(
    require.resolve('@codegena/oas3-example-specs/oas3-glide.json'),
  );

  const server = createServer((_request, response) => {
    response.setHeader('content-type', 'application/json');
    response.end(specification);
  });

  await once(server.listen(0, '127.0.0.1'), 'listening');

  const address = server.address();

  if (!address || typeof address === 'string') {
    throw new Error('The Glide specification server did not bind to a TCP port.');
  }

  const url = `http://127.0.0.1:${address.port}/swagger.json`;

  try {
    await withCliGraph(page, url, async () => {
      await page.getByRole('button', { name: 'Expand ./jobs directory', exact: true })
        .click();

      const barrel = page.getByRole('group', {
        name: 'jobs/index.ts generated file',
        exact: true,
      });
      const caption = barrel.getByText('Barrel file', { exact: true });

      await expect(caption).toBeVisible();
      await expect(page.getByRole('group', {
        name: 'GetJobsJobId declaration',
        exact: true,
      })).toHaveCount(0);
      await caption.click();

      await openGeneratedCode(page, isMobile);

      const code = page.getByRole('region', {
        name: 'Generated code editor for jobs/index.ts',
        exact: true,
      });

      await expect(code).toContainText(
        'export type { ResponseGetJobsJobId } from \'./response-get-jobs-job-id\';',
      );
      await expect(code).toContainText(
        'export type { PathParametersGetJobsJobId }'
        + ' from \'./path-parameters-get-jobs-job-id\';',
      );

      const validatorName = 'isPathParametersGetJobsJobId';

      await page.getByRole('button', { name: 'Search in files and directories' }).click();
      await page.getByRole('combobox').fill(validatorName);
      await expect(page.getByRole('option', {
        name: validatorName,
      })).toBeVisible();
    });
  }
  finally {
    const closed = once(server, 'close');

    server.close();
    await closed;
  }
});
