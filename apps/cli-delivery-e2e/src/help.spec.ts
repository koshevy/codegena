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

  it('shows the same convert usage with either schema syntax', async () => {
    const { stdout } = await runPublishedCli(['convert', '--help']);
    const named = await runPublishedCli(['convert', '--schemaFilePath=x.json', '--help']);

    expect(stdout).toContain('oas3-visitor-typescript convert <schema>');
    expect(stdout).toContain('[default: "./generated"]');
    expect(stdout).toContain('[default: "separateFiles"]');
    expect(stdout).not.toContain('npx oas3ts graph');
    expect(named.stdout).toBe(stdout);
  });

  it('highlights a copyable Glide example in root help', async () => {
    const schemaUrl = 'https://raw.githubusercontent.com/koshevy/codegena/'
      + 'refs/heads/codegena-4.x/packages/oas3-example-specs/'
      + 'specifications/oas3-glide.json';
    const command = [
      'npx oas3ts graph',
      `  ${schemaUrl}`,
      '  --format=web',
      '  --plugins="@codegena-preview/oas3-visitor-typescript-plugins/ajv-validators"',
    ].join(' \\\n');

    const [plain, colored, graphHelp] = await Promise.all([
      runPublishedCli(['--help'], cliConsumer, ['FORCE_COLOR=0']),
      runPublishedCli(['--help'], cliConsumer, ['FORCE_COLOR=1']),
      runPublishedCli(['graph', '--help']),
    ]);
    const firstLine = colored.stdout.split('\n').find((line) => (
      stripVTControlCharacters(line).startsWith('npx oas3ts graph ')
    ));

    expect(plain.stdout).toContain(
      `Want to see how it works?\nTry this command.\n${command}`,
    );
    expect(plain.stdout).toBe(stripVTControlCharacters(plain.stdout));
    expect(stripVTControlCharacters(colored.stdout)).toContain(command);
    expect(firstLine).toBeDefined();
    expect(firstLine).not.toBe(stripVTControlCharacters(firstLine ?? ''));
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
    expect(helpText).toContain('oas3-visitor-typescript convert <schema>');
    expect(helpText).toContain('oas3-visitor-typescript graph <schema>');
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
