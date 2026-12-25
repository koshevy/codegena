import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

import { getCustomCliParams } from './expected-custom-cli-params';
import {
  cliConsumer,
  compileConsumer,
  getCompilerErrors,
  runPublishedCli,
  runWindowsWorkspaceCommand,
  runWorkspaceCommand,
} from './utils';

const {
  TYPESCRIPT_5_VERSION: typescript5Version,
  TYPESCRIPT_6_VERSION: typescript6Version,
  TYPESCRIPT_7_VERSION: typescript7Version,
} = process.env;

if (!typescript5Version || !typescript6Version || !typescript7Version) {
  throw new Error('Set TypeScript versions in .env.local before running CLI E2E.');
}

const compilerVersions = [typescript5Version, typescript6Version, typescript7Version];
const specifications = ['github', 'one-password', 'pet-store'] as const;
const rootAssignmentLines = { 'github': [4], 'one-password': [4], 'pet-store': [4] };
const importForms = [
  { assignmentLines: rootAssignmentLines, directory: '01-root-namespace' },
  { assignmentLines: rootAssignmentLines, directory: '02-root-default' },
  { assignmentLines: null, directory: '03-subpath-default' },
  {
    assignmentLines: {
      'github': [5, 10],
      'one-password': [6, 11, 15, 19],
      'pet-store': [5, 10],
    },
    directory: '04-subpath-named',
  },
  { assignmentLines: rootAssignmentLines, directory: '05-root-named' },
  { assignmentLines: rootAssignmentLines, directory: '06-root-lib' },
];

const { dontSkipTestsForWindows } = getCustomCliParams();
const describeWindows = dontSkipTestsForWindows ? describe : describe.skip;

describe('oas3ts convert', () => {
  describe('PUB-05 generated files', () => {
    const schema = '/opt/e2e/specifications/composed-types.json';

    it('writes the generated file quietly with the global silent option', async () => {
      const output = await runPublishedCli([
        '--silent=true', 'convert', `--schemaFilePath=${schema}`, '-o=quiet',
      ]);

      expect(output.stdout).toBe('');
      expect(output.stderr).toBe('');

      const file = await runWorkspaceCommand('cat', [
        'quiet/inline-object-composition-properties.ts',
      ], cliConsumer);

      expect(file.stdout).toContain('export ');
    });

    it('shows convert help when given only an output directory', async () => {
      const invocation = runPublishedCli(['convert', '-o', 'single']);

      await expect(invocation).rejects.toMatchObject({
        code: 1,
        stderr: expect.stringContaining('oas3-typescript convert [schema]'),
      });
      await expect(invocation).rejects.toMatchObject({
        stderr: expect.stringContaining('No schema given.'),
      });
    });

    it('matches the published npm API for single-file output', async () => {
      const { stdout } = await runPublishedCli([
        'convert', schema, '-o', 'single', '--mode=singleFile',
      ]);

      const files = await runWorkspaceCommand('ls', ['single'], cliConsumer);
      const content = await runWorkspaceCommand('cat', ['single/types.ts'], cliConsumer);

      await runWorkspaceCommand('node', ['render-single-file.mjs', schema], cliConsumer);

      const expected = await runWorkspaceCommand('cat', ['api.ts'], cliConsumer);

      expect(files.stdout.trim()).toBe('types.ts');
      expect(content.stdout).toBe(expected.stdout);
      expect(stdout).toMatch(
        /Generated 1 TypeScript file\(s\) in \d+(?:\.\d{1,2})?s\.\n$/,
      );
    });

    it('defaults to separate files with type imports', async () => {
      await runPublishedCli([
        'convert', `--schemaFilePath=${schema}`, '-o=separate',
      ]);

      const expectedFile = await readFile(join(
        __dirname, '__fixtures__/inline-object-composition-properties.ts.txt',
      ), 'utf8');

      const file = await runWorkspaceCommand('cat', [
        'separate/inline-object-composition-properties.ts',
      ], cliConsumer);

      expect(file.stdout).toBe(expectedFile);
    });
  });

  describe('PUB-01 generated imports', () => {
    beforeAll(async () => {
      await Promise.all(specifications.map(async (specification) => {
        const { stdout } = await runPublishedCli([
          'convert',
          `--schemaFilePath=/opt/e2e/specifications/${specification}.json`,
          '--outputDir=generated',
          '--mode=separateFiles',
        ], `/tmp/consumers/${specification}`);

        expect(stripVTControlCharacters(stdout)).toMatch(
          /Generated [1-9]\d* TypeScript file\(s\) in \d+(?:\.\d{1,2})?s\.\n$/,
        );
      }));
    });

    it.each([
      {
        specification: 'github', namespace: 'GitHubV3RestApi',
        path: 'actions/delete-artifact', operation: 'ActionsDeleteArtifact',
      },
      {
        specification: 'one-password', namespace: 'Api1PasswordConnect',
        path: 'items/delete-item-by-id', operation: 'ItemsDeleteItemById',
      },
    ])('exports $operation from the $specification files', async ({
      specification, namespace, path, operation,
    }) => {
      const directory = `/tmp/consumers/${specification}/generated`;
      const root = await runWorkspaceCommand('cat', ['index.ts'], directory);
      const file = await runWorkspaceCommand('cat', [`${path}/index.ts`], directory);

      expect(root.stdout).toContain(`export namespace ${namespace}`);
      expect(file.stdout).toContain(`export type { Response${operation} } from `);
      expect(file.stdout).toMatch(new RegExp(
        String.raw`export type \{\s*PathParameters${operation},?\s*\} from `,
      ));
      expect(file.stdout).not.toContain('export namespace');
    });

    describe.each(importForms)('$directory', ({ assignmentLines, directory }) => {
      describe.each(specifications)('%s', (specification) => {
        const project = `/tmp/consumers/${specification}/${directory}`;

        if (assignmentLines) {
          it.each(compilerVersions)(
            'accepts valid data on TypeScript %s',
            async (version) => {
              const { stdout, stderr } = await compileConsumer(
                project, version, 'tsconfig.json',
              );

              expect(stdout).toBe('');
              expect(stderr).toBe('');
            },
          );

          it.each(compilerVersions)(
            'rejects invalid data on TypeScript %s',
            async (version) => {
              const { error, errorLines } = await getCompilerErrors(
                () => compileConsumer(project, version, 'tsconfig.invalid.json'),
                /^invalid\.ts\((\d+),\d+\): error TS2322:/,
              );

              expect(error).toMatchObject({ stderr: '' });
              expect(errorLines).toEqual(assignmentLines[specification]);
            },
          );
        }
        else {
          it.each(compilerVersions)(
            'rejects default import on TypeScript %s',
            async (version) => {
              const { error, errorLines } = await getCompilerErrors(
                () => compileConsumer(project, version, 'tsconfig.invalid.json'),
                /^invalid\.ts\((\d+),\d+\): error TS(?:1192|2613):/,
              );

              expect(error).toMatchObject({ stderr: '' });
              expect(errorLines).toEqual([1]);
            },
          );
        }
      });
    });
  });

  describe('PUB-11 OpenAPI discriminator', () => {
    const directory = '/tmp/consumers/oas3-discriminator';
    const project = directory + '/discriminator';

    beforeAll(async () => {
      await runPublishedCli([
        'convert', '/opt/e2e/shared-specifications/oas3-discriminator.json',
        '-o', 'generated',
      ], directory);
    });

    it('compiles valid responses and narrows them by the discriminator', async () => {
      const result = await compileConsumer(project, typescript6Version, 'tsconfig.json');

      expect(result).toEqual({ stdout: '', stderr: '' });
    });

    it('rejects exchanged variant fields in payloads and narrowed branches', async () => {
      const excessProperty = 'Object literal may only specify known properties, and';
      const catType = 'Cat & { kind: "cat"; }';
      const dogType = '{ barks: boolean; kind: "dog"; }';
      const diagnostics = [
        `invalid.ts(5,53): error TS2353: ${excessProperty}`
        + ` 'barks' does not exist in type '${catType}'.`,
        `invalid.ts(6,53): error TS2353: ${excessProperty}`
        + ` 'name' does not exist in type '${dogType}'.`,
        `invalid.ts(10,16): error TS2339: Property 'barks'`
        + ` does not exist on type '${catType}'.`,
        `invalid.ts(13,14): error TS2339: Property 'name'`
        + ` does not exist on type '${dogType}'.`,
      ];

      await expect(
        compileConsumer(project, typescript6Version, 'tsconfig.invalid.json'),
      ).rejects.toMatchObject({
        stderr: '',
        stdout: diagnostics.join('\n') + '\n',
      });
    });
  });

  describeWindows('PUB-02 smoke test for Windows', () => {
    it('converts 1Password Connect and runs the compiled consumer', async () => {
      const platform = await runWindowsWorkspaceCommand('node', [
        '-p', 'process.platform',
      ]);

      expect(stripVTControlCharacters(platform.stdout).trim()).toBe('win32');

      const conversion = await runWindowsWorkspaceCommand('npx', [
        '--offline',
        '--loglevel=warn',
        '--',
        'oas3-typescript',
        'convert',
        String.raw`--schemaFilePath=.\one-password.json`,
        '--outputDir=generated',
        '--mode=separateFiles',
      ]);

      expect(stripVTControlCharacters(conversion.stdout)).toMatch(
        /Generated [1-9]\d* TypeScript file/,
      );

      await runWindowsWorkspaceCommand('node', [
        String.raw`Z:\opt\typescript\bin\tsc`,
        '--project', 'tsconfig.json', '--pretty', 'false',
      ]);

      await runWindowsWorkspaceCommand('node', [String.raw`build\valid.js`]);
    });
  });
});
