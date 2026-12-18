import { stripVTControlCharacters } from 'node:util';

import { getCustomCliParams } from '../expected-custom-cli-params';
import {
  cliConsumer, getCompilerErrors, runPublishedCli,
  runWindowsWorkspaceCommand, runWorkspaceCommand,
} from '../utils';

const plugin = '@codegena/oas3-typescript-plugin-ajv';
const specs = '/opt/e2e/shared-specifications';
const templates = '/opt/e2e/ajv-validator-consumers';
const compiler = cliConsumer + '/node_modules/typescript/bin/tsc';

const compilerOptions = [
  '--ignoreConfig', '--strict', '--exactOptionalPropertyTypes',
  '--module', 'node16', '--target', 'es2022', '--skipLibCheck', '--pretty', 'false',
];

interface SpecificationCase {
  name: string;
  extension: 'json' | 'jsonc';
  expectedLines: number[];
  graph: {
    typeFile: string;
    guardName: string;
    modelFile?: string;
    peerGuardFile?: string;
  };
}

const specifications: SpecificationCase[] = [
  {
    name: 'pet-store',
    extension: 'json',
    expectedLines: [7, 8, 9, 10, 11],
    graph: {
      typeFile: 'pets/show-pet-by-id/response-show-pet-by-id.ts',
      guardName: 'isResponseShowPetById',
      modelFile: 'pets/_common/pet.ts',
    },
  },
  {
    name: 'oas3-onepassword-connect',
    extension: 'json',
    expectedLines: [8, 9, 10, 11, 12, 13],
    graph: {
      typeFile: 'activity/response-activity-get-api-requests.ts',
      guardName: 'isResponseActivityGetApiRequests',
      modelFile: '_common/error-response.ts',
      peerGuardFile: '_ajv-validators/activity/is-activity-get-api-requests-response.ts',
    },
  },
  {
    name: 'oas3-glide',
    extension: 'json',
    expectedLines: [8, 9, 10, 11, 12, 13],
    graph: {
      typeFile: 'tables/by-table-id/rows/row/patch-tables-table-id-rows-row-id/'
        + 'request-headers-patch-tables-table-id-rows-row-id.ts',
      guardName: 'isRequestHeadersPatchTablesTableIdRowsRowId',
    },
  },
  {
    name: 'oas3-api-github-com',
    extension: 'json',
    expectedLines: [9, 10, 11, 12, 13, 14, 15],
    graph: {
      typeFile: 'rate-limit/response-rate-limit-get.ts',
      guardName: 'isResponseRateLimitGet',
      modelFile: '_common/basic-error.ts',
    },
  },
  {
    name: 'comprehensive',
    extension: 'jsonc',
    expectedLines: [3, 4],
    graph: {
      typeFile: 'another-simple-object-with-properties.ts',
      guardName: 'isAnotherSimpleObjectWithProperties',
    },
  },
];

async function createConsumerDirectory(name: string): Promise<string> {
  const { stdout } = await runWorkspaceCommand('mktemp', [
    '-d', 'ajv-' + name + '.XXXXXX',
  ], cliConsumer);

  return cliConsumer + '/' + stdout.trim();
}

async function runConsumer(directory: string, template: string): Promise<void> {
  await runWorkspaceCommand('cp', [templates + '/' + template, 'valid.ts'], directory);
  await runWorkspaceCommand('node', [
    compiler, ...compilerOptions, 'valid.ts',
  ], directory);
  await runWorkspaceCommand('node', [
    '--disallow-code-generation-from-strings', 'valid.js',
  ], directory);
}

describe('PUB-08 published AJV validators', () => {
  beforeAll(async () => {
    await runWorkspaceCommand('npm', [
      'install', '--ignore-scripts', `${plugin}@e2e`,
    ], cliConsumer);
  });

  it('publishes the visitor through the package root', async () => {
    const readExports = [
      'const { dirname, join } = require("node:path");',
      'const directory = dirname(require.resolve(process.argv[1]));',
      'const manifest = require(join(directory, "package.json"));',
      'process.stdout.write(JSON.stringify(Object.keys(manifest.exports)));',
    ].join('\n');

    const { stdout } = await runWorkspaceCommand(
      'node', ['--eval', readExports, plugin], cliConsumer,
    );

    expect(JSON.parse(stdout)).toEqual(['.']);
  });

  it.each(specifications)(
    'converts $name and checks the generated types and guards in a consumer',
    async ({ name, extension, expectedLines }) => {
      const directory = await createConsumerDirectory(name);

      await runPublishedCli([
        'convert', specs + '/' + name + '.' + extension, '-o', 'generated',
        '--mode', 'separateFiles', '--plugins', plugin, '--silent',
      ], directory);

      await runConsumer(directory, name + '/valid.ts.template');

      await runWorkspaceCommand('cp', [
        templates + '/' + name + '/invalid.ts.template', 'invalid.ts',
      ], directory);

      const { errorLines } = await getCompilerErrors(
        () => runWorkspaceCommand('node', [
          compiler, ...compilerOptions, '--noEmit', 'invalid.ts',
        ], directory),
        /^invalid\.ts\((\d+),\d+\): error TS(?:2322|2345):/,
      );

      expect(errorLines).toEqual(expectedLines);
    },
    300_000,
  );

  it('runs the Petstore request guard in single-file mode', async () => {
    const directory = await createConsumerDirectory('pet-store-single-file');

    await runPublishedCli([
      'convert', specs + '/pet-store.json', '-o', 'generated',
      '--mode', 'singleFile', '--plugins', plugin, '--silent',
    ], directory);
    await runConsumer(directory, 'pet-store/single-file.ts.template');
  });

  it.each(specifications)(
    'exports file-level relationships for $name',
    async ({ name, extension, graph }) => {
      await runWorkspaceCommand('node', [
        templates + '/check-graph-relations.mjs',
        plugin, specs + '/' + name + '.' + extension, JSON.stringify(graph),
      ], cliConsumer);
    },
    300_000,
  );

  it('PUB-10 generates guards for YAML responses and query parameters', async () => {
    const openapi = '/opt/e2e/specifications/yaml-openapi.yml';
    const { stdout, stderr } = await runPublishedCli([
      'convert', openapi, '--mode=stdout', '--silent', `--plugins=${plugin}`,
    ]);

    expect(stderr).toBe('');
    expect(stdout).toContain('isQueryParametersListItems');
    expect(stdout).toContain('isResponseListItems');
  });

  it('reports the failing entry in a comma-separated plugin list', async () => {
    await expect(runPublishedCli([
      'graph', specs + '/pet-store.json', '--plugins', plugin + ',typescript',
    ])).rejects.toThrow(/Cannot load visitor plugin "typescript"/);
  });
});

const windows = getCustomCliParams().dontSkipTestsForWindows ? describe : describe.skip;

windows('PUB-02 AJV validators on Windows', () => {
  it('runs a strict consumer of guards generated from Petstore', async () => {
    const npm = process.env['WIN_NODE_DIR']
      + String.raw`\node_modules\npm\bin\npm-cli.js`;

    await runWindowsWorkspaceCommand('node', [
      npm, 'install', '--ignore-scripts', '@codegena/oas3-typescript@e2e',
      `${plugin}@e2e`,
    ]);
    await runWindowsWorkspaceCommand('npx', [
      '--offline', '--', 'oas3ts', 'convert', 'pet-store.json',
      '-o', 'generated', '--mode', 'separateFiles', '--plugins', plugin,
    ]);
    await runWindowsWorkspaceCommand('node', [
      String.raw`Z:\opt\typescript\bin\tsc`, ...compilerOptions, 'check-pet-guard.ts',
    ]);

    const result = await runWindowsWorkspaceCommand('node', ['check-pet-guard.js']);

    expect(stripVTControlCharacters(result.stdout).trim()).toBe('Petstore guards passed');
  });
});
