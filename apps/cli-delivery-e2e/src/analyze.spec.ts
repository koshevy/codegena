import { basename, join } from 'node:path/posix';
import { stripVTControlCharacters } from 'node:util';

import { cliConsumer, runPublishedCli, runWorkspaceCommand } from './utils';

const account = '/opt/e2e/specifications/account.jsonc';

describe('PUB-06 oas3ts analyze', () => {
  let directory: string;

  beforeEach(async () => {
    const { stdout } = await runWorkspaceCommand('mktemp', ['-d'], '/tmp');

    directory = stdout.trim();
    await runWorkspaceCommand('mkdir', ['work'], directory);
  });

  function runAnalysis(
    args: string[],
    shouldUseColor = false,
  ): ReturnType<typeof runPublishedCli> {
    return runPublishedCli(['analyze', ...args], join(directory, 'work'), [
      `TMPDIR=${directory}`, shouldUseColor ? 'FORCE_COLOR=1' : 'NO_COLOR=1',
    ]);
  }

  async function writeFile(path: string, text: string): Promise<void> {
    await runWorkspaceCommand('sh', [
      '-c', 'printf %s "$2" > "$1"', 'write-fixture', path, text,
    ], directory);
  }

  async function readFile(path: string): Promise<string> {
    const { stdout } = await runWorkspaceCommand('cat', [path], directory);

    return stdout;
  }

  function analyze(...args: string[]): ReturnType<typeof runPublishedCli> {
    return runAnalysis(args);
  }

  async function json(...args: string[]): Promise<unknown> {
    const { stdout, stderr } = await analyze(...args, '--format', 'json');

    expect(stderr).toBe('');
    return JSON.parse(stdout) as unknown;
  }

  async function entries(): Promise<string[]> {
    const { stdout } = await runWorkspaceCommand('find', [
      '.', '-name', '*.cache',
    ], directory);

    return stdout.trim().split('\n').filter(Boolean).toSorted();
  }

  it('prints a summary and ranks imports without writing TypeScript files', async () => {
    const { stdout, stderr } = await analyze(account);

    expect(stdout).toMatch(/\| Generated files +\| +2 \|/);
    expect(stdout).toMatch(/\| Declarations +\| +2 \|/);
    expect(stdout).toMatch(/\| File imports +\| +1 \|/);
    expect(stdout).toMatch(/\| +1 \| user\.ts \|/);
    expect(stderr).toBe('');
    expect(await json(account)).toEqual({
      kind: 'summary', files: 2, declarations: 2, imports: 1, warnings: 0,
      mostImported: [{ file: 'user.ts', importedBy: 1 }], diagnostics: [],
    });

    const work = await runWorkspaceCommand('ls', ['-A', 'work'], directory);

    expect(work.stdout).toBe('');
  });

  it.each<[string, string[]]>([
    ['summary', []],
    ['file', ['--inspect', 'user.ts']],
    ['declaration', ['--inspect', 'User']],
  ])('styles the %s report and preserves its plain text', async (_, args) => {
    const { stdout: plain } = await analyze(account, ...args);
    const { stdout: colored } = await runAnalysis([account, ...args], true);

    expect(colored).not.toBe(plain);
    expect(stripVTControlCharacters(colored)).toBe(plain);
  });

  it('keeps JSON free of terminal styling when colors are enabled', async () => {
    const args = [account, '--format', 'json'];
    const { stdout } = await runAnalysis(args, true);

    const { stdout: plain } = await analyze(...args);

    expect(stdout).toBe(plain);
  });

  it.each(['SIGINT', 'SIGTERM'])(
    'serves the installed Playground and its analysis until %s',
    async (signal) => {
      await runWorkspaceCommand('node', [
        'serve-analysis.mjs', account, signal, directory,
      ], cliConsumer);
    },
  );

  it('inspects file imports and declaration references in both directions', async () => {
    expect(await json(account, '--inspect', 'user.ts')).toMatchObject({
      kind: 'file', id: 'user.ts', importedBy: ['account.ts'],
      imports: [], declarations: ['user.ts::User'],
    });
    expect(await json(account, '--inspect', 'account.ts')).toMatchObject({
      imports: ['user.ts'], importedBy: [],
    });

    const user = await json(account, '--inspect', 'User');

    expect(user).toEqual(await json(account, '--inspect', 'user.ts::User'));
    expect(user).toMatchObject({
      kind: 'declaration', id: 'user.ts::User', referencedBy: ['account.ts::Account'],
      references: [], source: { fileName: basename(account), line: 6, col: 13 },
    });
    expect(await json(account, '--inspect', 'Account')).toMatchObject({
      references: ['user.ts::User'],
    });

    const { stdout } = await analyze(account, '--inspect', 'User');

    expect(stdout).toMatch(/\| Referenced by +\| account\.ts::Account +\|/);
  });

  it('includes the conversion warning and its source location', async () => {
    const schema = join(directory, 'limits.json');

    await writeFile(schema, '{"title":"Count","type":"integer","maximum":2}');

    const report = await json(schema);

    expect(report).toMatchObject({
      warnings: 1, diagnostics: [{
        level: 'warn', message: expect.stringContaining('maximum'),
        source: { fileName: 'limits.json', line: 1 },
      }],
    });
    expect(JSON.stringify(report)).not.toContain(String.raw`\u001b`);

    const { stdout: summary } = await analyze(schema);
    const { stdout: colored } = await runAnalysis([schema], true);

    expect(stripVTControlCharacters(colored)).toBe(summary);

    const { stdout } = await analyze(schema, '--inspect', 'Count');

    expect(stdout).toMatch(/\| Level +\| Source +\| Message +\|/);
    expect(stdout).toContain('maximum');
  });

  it('preserves Unicode source filenames at a column boundary', async () => {
    const file = `${'a'.repeat(59)}😀tail.json`;
    const path = join(directory, file);

    await writeFile(path, '{"title":"Count","type":"integer"}');

    const { stdout } = await analyze(path, '--inspect', 'Count');

    expect(stdout).toContain('😀');
    expect(stdout).not.toContain('�');
  });

  it('reuses the checksum across queries and rebuilds damaged entries', async () => {
    const input = join(directory, 'local.jsonc');
    const source = await readFile(account);

    await writeFile(input, source);

    const first = await json(input);
    const [entry] = await entries();
    const cachePath = join(directory, entry);

    await runWorkspaceCommand('touch', ['-d', '@946684800', cachePath], directory);
    await analyze(input, '--inspect', 'User');

    const reused = await runWorkspaceCommand('stat', ['-c', '%Y', cachePath], directory);

    expect(reused.stdout.trim()).toBe('946684800');
    await writeFile(cachePath, 'broken');
    expect(await json(input)).toEqual(first);
    await writeFile(cachePath, JSON.stringify({ files: [42] }));
    expect(await json(input)).toEqual(first);
    await writeFile(input, '{"title":"Changed","type":"string"}');
    expect(await json(input)).toMatchObject({ files: 1 });
    expect(await entries()).toHaveLength(2);
  });

  it('replaces a valid stale graph when --clearCache is requested', async () => {
    const fresh = await json(account);
    const [entry] = await entries();
    const cachePath = join(directory, entry);
    const other = join(directory, 'other.json');

    await writeFile(other, '{"title":"Other","type":"string"}');
    await json(other);

    const bothEntries = await entries();
    const stale = {
      files: ['stale.ts'], declarations: [], imports: [], references: [], diagnostics: [],
    };

    await writeFile(cachePath, JSON.stringify(stale));
    expect(await json(account)).toMatchObject({ files: 1, declarations: 0 });
    expect(await json(account, '--clearCache')).toEqual(fresh);
    expect(await readFile(cachePath)).not.toContain('stale.ts');
    expect(await json(account, '--inspect', 'User')).toMatchObject({
      id: 'user.ts::User',
    });
    expect(await entries()).toEqual(bothEntries);
  });

  it('keeps filenames and source locations correct for identical inputs', async () => {
    const source = '{"type":"object","properties":{"name":{"type":"string"}}}';
    const first = join(directory, 'customer.json');
    const other = join(directory, 'order.json');

    await Promise.all([writeFile(first, source), writeFile(other, source)]);

    const customer = await json(first, '--inspect', 'Customer');

    expect(customer).toMatchObject({ source: { fileName: 'customer.json' } });
    expect(await json(other, '--inspect', 'Order')).toMatchObject({
      source: { fileName: 'order.json' },
    });
    await runWorkspaceCommand('mkdir', ['sub'], directory);

    const copy = join(directory, 'sub', 'customer.json');

    await writeFile(copy, source);
    expect(await json(copy, '--inspect', 'Customer')).toEqual(customer);
    expect(await entries()).toHaveLength(2);
  });

  it('exits with an error for an unknown selector or missing input', async () => {
    await expect(analyze(account, '--inspect', 'Missing', '--format', 'json'))
      .rejects.toMatchObject({ stdout: '', stderr: expect.stringContaining('Missing') });
    await expect(analyze(join(directory, 'absent.json'), '--format', 'json'))
      .rejects.toMatchObject({
        stdout: '', stderr: expect.stringContaining('absent.json'),
      });
  });
});
