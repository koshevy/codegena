import { join } from 'node:path/posix';

import { cliConsumer, runPublishedCli, runWorkspaceCommand } from './utils';

const account = '/opt/e2e/specifications/account.jsonc';

describe('PUB-06 oas3ts graph', () => {
  let directory: string;

  beforeEach(async () => {
    const { stdout } = await runWorkspaceCommand('mktemp', ['-d'], '/tmp');

    directory = stdout.trim();
  });

  function run(...args: string[]): ReturnType<typeof runPublishedCli> {
    return runPublishedCli(args, directory, [`TMPDIR=${directory}`, 'FORCE_COLOR=1']);
  }

  it('writes the raw graph by default and reuses it with quiet JSON output', async () => {
    const first = await run('graph', account);
    const graph: unknown = JSON.parse(first.stdout);
    const user = expect.objectContaining({
      kind: 'item', identifierName: 'User', text: expect.stringContaining('User'),
      sourceLocation: { fileName: 'account.jsonc', line: 6, col: 13 },
    });

    expect(first.stderr).toContain('Preparing the graph');
    expect(graph).toMatchObject({
      nodes: expect.arrayContaining([expect.objectContaining({
        id: 'user.ts::User', data: user,
      })]),
      edges: expect.arrayContaining([expect.objectContaining({
        source: 'account.ts', target: 'user.ts', data: { relation: 'import' },
      })]),
      logs: [],
    });

    const cache = await runWorkspaceCommand('find', [
      directory, '-name', '*.cache',
    ], directory);
    const file = cache.stdout.trim();

    await runWorkspaceCommand('touch', ['-d', '@946684800', file], directory);

    const second = await run(
      '--silent=true', 'graph', account, '--format=graphviz', '--format=json',
    );
    const timestamp = await runWorkspaceCommand('stat', ['-c', '%Y', file], directory);

    expect(second.stdout).toBe(first.stdout);
    expect(second.stderr).toBe('');
    expect(timestamp.stdout.trim()).toBe('946684800');
    await runWorkspaceCommand('truncate', ['-s', '0', file], directory);

    const repaired = await run('graph', account, '--silent');

    expect(repaired.stdout).toBe(first.stdout);
  });

  it('writes directed DOT with file membership and graph-core imports', async () => {
    const { stdout, stderr } = await run(
      'graph', account, '--format=graphviz', '--silent',
    );

    expect(stderr).toBe('');
    expect(stdout).toMatch(/^digraph Codegena \{/);
    expect(stdout).toContain('"account.ts" -> "user.ts" [label="import"]');
    expect(stdout).not.toContain('[label="reference"]');
    expect(stdout).toContain('"user.ts" -> "user.ts::User" [label="declares"');
  });

  it.each([
    ['SIGINT', 'false'], ['SIGINT', 'true'], ['SIGTERM', 'false'], ['SIGTERM', 'true'],
  ])(
    'opens the graph in a browser and shuts down on %s with silent=%s',
    async (signal, silent) => {
      await runWorkspaceCommand('node', [
        'serve-graph.mjs', account, signal, directory, silent,
      ], cliConsumer);
    },
  );

  it('locates declarations and warnings in formatted HTTP JSON', async () => {
    const name = 'compact-account.json';
    const fixture = `/opt/e2e/specifications/${name}`;
    const raw = await run('graph', fixture, '--silent');

    expect(JSON.parse(raw.stdout)).toMatchObject({
      logs: [expect.objectContaining({
        jsoncNode: expect.objectContaining({ line: 1 }),
      })],
    });

    const web = await runWorkspaceCommand('env', [
      `TMPDIR=${directory}`, 'node', 'serve-graph.mjs', fixture, 'SIGINT',
      directory, 'true', 'http',
    ], cliConsumer);

    const user = expect.objectContaining({
      id: 'user.ts::User',
      data: expect.objectContaining({
        sourceLocation: { fileName: name, line: 10, col: 13 },
      }),
    });

    expect(JSON.parse(web.stdout)).toMatchObject({
      nodes: expect.arrayContaining([user]),
      logs: [expect.objectContaining({
        jsoncNode: { fileName: name, line: 13, col: 15 },
      })],
    });
    await expect(run('graph', fixture, '--silent')).resolves.toMatchObject({
      stdout: raw.stdout,
    });
  });

  it('rejects unsupported formats, removed options and missing input', async () => {
    await expect(run('analyze', account)).rejects.toMatchObject({
      stdout: '', stderr: expect.stringContaining('analyze'),
    });
    await expect(run('graph', account, '--silent=maybe')).rejects.toMatchObject({
      stdout: '', stderr: expect.stringContaining('--silent=true or --silent=false'),
    });
    await expect(run('graph', account, '--format=text')).rejects.toMatchObject({
      stdout: '', stderr: expect.stringContaining('text'),
    });
    await expect(run('graph', account, '--inspect', 'User')).rejects.toMatchObject({
      stdout: '', stderr: expect.stringContaining('inspect'),
    });
    await expect(run('graph', join(directory, 'missing.json'), '--silent')).rejects
      .toMatchObject({ stdout: '', stderr: expect.stringContaining('missing.json') });
  });
});
