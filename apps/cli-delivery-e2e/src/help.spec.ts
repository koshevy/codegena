import assert from 'node:assert/strict';
import { stripVTControlCharacters } from 'node:util';

import { cliConsumer, runPublishedCli, runWorkspaceCommand } from './utils';

describe('PUB-04 oas3ts --help', () => {
  it('shows help and suggests a command when invoked without arguments', async () => {
    const { stdout } = await runPublishedCli(['--help']);

    await expect(runPublishedCli([])).rejects.toMatchObject({
      code: 1,
      stdout,
      stderr: expect.stringContaining('To get started, use "graph"'),
    });
  });

  it.each([
    [['graph'], 'oas3-visitor-typescript graph [schema]', 'No schema given.'],
    [
      ['graph1'], 'oas3-visitor-typescript <command> [options]',
      'Unknown argument: graph1',
    ],
    [
      ['graph', '--port=-1'], 'oas3-visitor-typescript graph [schema]',
      '--port must be an integer from 0 to 65535',
    ],
  ] as const)(
    'shows help once on stderr for %j',
    async (args, usage, message) => {
      let failure: unknown;

      try {
        await runPublishedCli([...args]);
      }
      catch (error) {
        failure = error;
      }

      assert(typeof failure === 'object' && failure !== null && 'stderr' in failure);
      assert(typeof failure.stderr === 'string');

      expect(failure).toMatchObject({ code: 1, stdout: '' });
      expect(failure.stderr.split(`${usage}\n\n`)).toHaveLength(2);
      expect(failure.stderr).toContain(message);
    },
  );

  it('shows the same convert usage with either schema syntax', async () => {
    const { stdout } = await runPublishedCli(['convert', '--help']);
    const named = await runPublishedCli(['convert', '--schemaFilePath=x.json', '--help']);

    expect(stdout).toContain('oas3-visitor-typescript convert [schema]');
    expect(stdout).toContain('[default: "./generated"]');
    expect(stdout).toContain('[default: "separateFiles"]');
    expect(stdout).not.toContain('npx oas3ts graph');
    expect(named.stdout).toBe(stdout);
  });

  it('highlights a copyable Glide example in root help', async () => {
    const schemaUrl = [
      'https://raw.githubusercontent.com/koshevy/codegena/',
      'refs/heads/codegena-4.x/packages/oas3-example-specs/',
      'specifications/oas3-glide.json',
    ].join('');
    const command = [
      'npx oas3ts graph',
      `  ${schemaUrl}`,
      '  --format=web',
      '  --plugins="@codegena-preview/oas3-visitor-typescript-plugins/ajv-validators"',
    ].join(' \\\n');

    const coloredCommand = command.split('\n').map((line) => (
      `\u{1B}[36m${line}\u{1B}[39m`
    )).join('\n');

    const [plain, colored, graphHelp] = await Promise.all([
      runPublishedCli(['--help'], cliConsumer, ['FORCE_COLOR=0']),
      runPublishedCli(['--help'], cliConsumer, ['FORCE_COLOR=1']),
      runPublishedCli(['graph', '--help']),
    ]);

    expect(plain.stdout).toContain(
      `Want to see how it works?\nTry this command:\n${command}`,
    );
    expect(plain.stdout).toBe(stripVTControlCharacters(plain.stdout));
    expect(colored.stdout).toContain(`\n${coloredCommand}\n`);
    expect(graphHelp.stdout).not.toContain('npx oas3ts graph');
  });

  it('describes the program in its help output', async () => {
    const { stdout, stderr } = await runPublishedCli(['--help']);
    const greeting = await runWorkspaceCommand('node', [
      '-p', 'require("@codegena/oas3-visitor-typescript/greeting").createGreeting(false)',
    ], cliConsumer);
    const helpText = stripVTControlCharacters(stdout);
    const normalizedHelpText = helpText.replaceAll(/\s+/g, ' ');

    expect(helpText).toContain(greeting.stdout.trimEnd());
    expect(helpText).toContain('oas3-visitor-typescript <command> [options]');
    expect(helpText).toContain('oas3-visitor-typescript convert [schema]');
    expect(helpText).toContain('oas3-visitor-typescript graph [schema]');
    expect(normalizedHelpText).toContain(
      'Convert a JSON Schema file to TypeScript declarations',
    );
    expect(helpText).toContain('Generate TypeScript from JSON Schema and OpenAPI 3');
    expect(normalizedHelpText).toContain('Dependency graphs and source metadata');
    expect(helpText).toContain('Options:');
    expect(helpText).toContain('--plugins');
    expect(stderr).toBe('');
  });
});
