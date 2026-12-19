import { cliConsumer, runPublishedCli, runWorkspaceCommand } from './utils';

const account = '/opt/e2e/specifications/yaml-account.YAML';
const openapi = '/opt/e2e/specifications/yaml-openapi.yml';
const invalid = '/opt/e2e/specifications/yaml-invalid.yml';

describe('PUB-10 oas3ts YAML files', () => {
  it('converts merges, overrides, and local references', async () => {
    const { stdout } = await runPublishedCli([
      'convert', account, '--mode=stdout', '--silent',
    ]);

    expect(stdout).toContain('export interface Account');
    expect(stdout).toContain('owner: User;');
    expect(stdout).toContain('name?: string;');
    expect(stdout).toContain('export interface User');
    expect(stdout).toContain('id: string;');
    expect(stdout).toContain('Registered account user.');
  });

  it('converts an unquoted OpenAPI response status', async () => {
    const { stdout, stderr } = await runPublishedCli([
      'convert', openapi, '--mode=stdout', '--silent',
    ]);

    expect(stderr).toBe('');
    expect(stdout).toContain('ResponseListItems');
    expect(stdout).toContain('TCode extends 200 = 200');
    expect(stdout).toContain('string[]');
  });

  it('locates declarations and warnings in the YAML served over HTTP', async () => {
    const { stdout: tempDirectory } = await runWorkspaceCommand('mktemp', ['-d'], '/tmp');
    const directory = tempDirectory.trim();

    const { stdout } = await runWorkspaceCommand('env', [
      `TMPDIR=${directory}`, 'node', 'serve-graph.mjs', account, 'SIGINT',
      directory, 'true', 'http',
    ], cliConsumer);

    const user = expect.objectContaining({
      id: 'user.ts::User',
      data: expect.objectContaining({
        sourceLocation: { fileName: 'yaml-account.YAML', line: 13, col: 3 },
      }),
    });

    const graph: unknown = JSON.parse(stdout);

    expect(graph).toMatchObject({
      nodes: expect.arrayContaining([user]),
      logs: expect.arrayContaining([expect.objectContaining({
        level: 'warn',
        jsoncNode: { fileName: 'yaml-account.YAML', line: 11, col: 5 },
      })]),
    });
  });

  it('locates OpenAPI declarations at YAML parameter and response keys', async () => {
    const { stdout } = await runPublishedCli(['graph', openapi, '--silent']);
    const graph: unknown = JSON.parse(stdout);

    const parameters = expect.objectContaining({
      data: expect.objectContaining({
        identifierName: 'PathParametersListItems',
        sourceLocation: { fileName: 'yaml-openapi.yml', line: 10, col: 7 },
      }),
    });

    const response = expect.objectContaining({
      data: expect.objectContaining({
        identifierName: 'ResponseListItems',
        sourceLocation: { fileName: 'yaml-openapi.yml', line: 19, col: 7 },
      }),
    });

    expect(graph).toMatchObject({
      nodes: expect.arrayContaining([parameters, response]),
    });
  });

  it('reports cyclic YAML aliases at the alias use site', async () => {
    const cycle = '/opt/e2e/specifications/yaml-cycle.yml';
    const graph = runPublishedCli(['graph', cycle, '--silent']);

    await expect(graph).rejects.toMatchObject({
      code: 1,
      stdout: '',
      stderr: expect.stringContaining('Cyclic YAML aliases cannot be converted'),
    });
    await expect(graph).rejects.toMatchObject({
      stderr: expect.stringContaining('yaml-cycle.yml:3:8'),
    });
  });

  it('reports the line and column of an invalid YAML mapping', async () => {
    await expect(runPublishedCli(['graph', invalid, '--silent'])).rejects.toMatchObject({
      code: 1,
      stdout: '',
      stderr: expect.stringContaining('Map keys must be unique at line 2, column 1'),
    });
  });
});
