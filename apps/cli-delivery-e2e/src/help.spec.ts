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
    expect(named.stdout).toBe(stdout);
  });

  it('describes the program in its help output', async () => {
    const { stdout } = await runPublishedCli(['--help']);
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
  });
});
