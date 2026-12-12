import { join } from 'node:path/posix';

import { cliConsumer, runPublishedCli, runWorkspaceCommand } from '../utils';

const glideUrl = 'https://raw.githubusercontent.com/glideapps/api-docs/'
  + 'refs/heads/main/openapi/swagger.json';
const previewPackage = '@codegena-preview/oas3-visitor-typescript-plugins';
const plugin = `--plugins=${previewPackage}/ajv-validators`;

describe('PUB-09 Glide with the preview AJV validators entrypoint', () => {
  let directory: string;

  beforeAll(async () => {
    await runWorkspaceCommand('npm', [
      'install', '--ignore-scripts',
      `${previewPackage}@npm:@codegena/oas3-visitor-typescript-plugins@e2e`,
    ], cliConsumer);

    const { stdout } = await runWorkspaceCommand('mktemp', [
      '-d', join(cliConsumer, 'glide-preview.XXXXXX'),
    ], cliConsumer);

    directory = stdout.trim();
  });

  it('serves the live Glide graph with preview validators', async () => {
    const { stdout } = await runWorkspaceCommand('env', [
      `TMPDIR=${directory}`,
      'node', 'serve-graph.mjs', glideUrl, 'SIGINT', directory, 'false', 'https', plugin,
    ], cliConsumer);
    const nodeIds: unknown = JSON.parse(stdout);

    expect(nodeIds).toEqual(expect.arrayContaining([
      'jobs/index.ts',
      expect.stringMatching(/::isRequestHeadersPatchTablesTableIdRowsRowId$/),
    ]));
  });

  it.each([
    {
      destination: 'generated',
      declaration: 'tables/_common/a-collection-of-row-objects.ts',
      validator: '_ajv-validators/tables/_common/is-a-collection-of-row-objects.ts',
      options: [],
    },
    {
      destination: 'custom-output',
      declaration: 'types.ts',
      validator: '_ajv-validators/is-types.ts',
      options: ['-o', 'custom-output', '--mode=singleFile'],
    },
  ])('writes Glide declarations and validators to $destination', async ({
    destination,
    declaration,
    validator,
    options,
  }) => {
    const output = join(directory, destination);
    const { stdout } = await runPublishedCli([
      'convert', glideUrl, plugin, ...options,
    ], directory);

    const [declarations, validators] = await Promise.all([
      runWorkspaceCommand('cat', [declaration], output),
      runWorkspaceCommand('cat', [validator], output),
    ]);

    expect(stdout).toMatch(/Generated [1-9]\d* TypeScript file\(s\)/);
    expect(declarations.stdout).toContain('export type ACollectionOfRowObjects');
    expect(validators.stdout).toContain('export const isACollectionOfRowObjects');
  });
});
