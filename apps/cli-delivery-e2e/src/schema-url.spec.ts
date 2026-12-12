import { join } from 'node:path/posix';

import { cliConsumer, runPublishedCli, runWorkspaceCommand } from './utils';

const account = '/opt/e2e/specifications/account.jsonc';

describe('PUB-07 oas3ts schema URLs', () => {
  let directory: string;

  beforeAll(async () => {
    const { stdout } = await runWorkspaceCommand('mktemp', ['-d'], '/tmp');

    directory = stdout.trim();
    await runWorkspaceCommand('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-noenc', '-days', '1',
      '-subj', '/CN=localhost', '-addext', 'subjectAltName=IP:127.0.0.1',
      '-keyout', 'key.pem', '-out', 'cert.pem',
    ], directory);
  });

  function runUrl(
    scheme: string, path: string, ...args: string[]
  ): ReturnType<typeof runWorkspaceCommand> {
    return runWorkspaceCommand('env', [
      `NODE_EXTRA_CA_CERTS=${join(directory, 'cert.pem')}`,
      'node', 'with-schema-url.mjs', scheme, directory, path, ...args, '--silent',
    ], cliConsumer);
  }

  it.each(['http', 'https'])('converts a schema served over %s', async (scheme) => {
    const destination = join(directory, scheme);

    await runUrl(
      scheme, '/latest?revision=2', 'convert', '-o', destination, '--mode=singleFile',
    );

    const remote = await runWorkspaceCommand('cat', ['types.ts'], destination);

    await runPublishedCli([
      'convert', account, '-o', 'local', '--mode=singleFile', '--silent',
    ], directory);

    const local = await runWorkspaceCommand('cat', ['local/types.ts'], directory);

    expect(remote.stdout).toContain('export interface User');
    expect(remote.stdout).toBe(local.stdout);
  });

  it.each(['http', 'https'])('exports the same graph from %s', async (scheme) => {
    const remote = await runUrl(scheme, '/latest?revision=2', 'graph');
    const local = await runPublishedCli(['graph', account, '--silent']);

    expect(remote.stdout).toBe(local.stdout);
    expect(remote.stderr).toBe('');
  });

  it.each(['graph', 'convert'])('reports HTTP errors from %s', async (command) => {
    const args = command === 'convert' ? ['-o', directory] : [];

    const result = runUrl('http', '/missing.json', command, ...args);

    await expect(result).rejects.toMatchObject({
      code: 1, stdout: '', stderr: expect.stringContaining('HTTP 404'),
    });
  });
});
