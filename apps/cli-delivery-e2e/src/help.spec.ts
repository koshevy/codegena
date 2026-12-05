import { stripVTControlCharacters } from 'node:util';

import { cliConsumer, runPublishedCli, runWorkspaceCommand } from './utils';

describe('PUB-04 oas3ts --help', () => {
  it('describes the program in its help output', async () => {
    const { stdout } = await runPublishedCli(['--help']);
    const greeting = await runWorkspaceCommand('node', [
      '-p', 'require("@codegena/oas3-visitor-typescript/greeting").createGreeting(false)',
    ], cliConsumer);
    const helpText = stripVTControlCharacters(stdout);
    const normalizedHelpText = helpText.replaceAll(/\s+/g, ' ');

    expect(helpText).toContain(greeting.stdout.trimEnd());
    expect(helpText).toContain('oas3-visitor-typescript <command> [options]');
    expect(helpText).toContain('oas3-visitor-typescript convert');
    expect(helpText).toContain('oas3-visitor-typescript analyze');
    expect(normalizedHelpText).toContain(
      'Convert a JSON Schema file to TypeScript declarations',
    );
    expect(helpText).toContain('Generate TypeScript from JSON Schema and OpenAPI 3');
    expect(normalizedHelpText).toContain('Dependency graphs and source metadata');
    expect(helpText).toContain('Options:');
  });
});
