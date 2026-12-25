import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// Each fixture supplies a path, file contents, and an optional expected rule ID.
const cases: [file: string, content: string, rule?: string][] = [
  ['empty.sh', '', 'stored-shell-file'],
  ['apps/demo-e2e/fixture/setup.sh', '#!/bin/sh\ntrue', 'stored-shell-file'],
  ['tools/convert', '#!/usr/bin/env -S bash -eu\ntrue', 'stored-shell-shebang'],
  ['tools/convert.custom', '#!/bin/sh\ntrue', 'stored-shell-shebang'],
  ['tools/check', '#!/usr/bin/env node\nconsole.log("ok")'],
  ['Dockerfile', 'RUN <<EOF\n#!/bin/sh\necho ok\nEOF'],
  ['.github/workflows/test.yml', 'steps:\n  - run: echo ok'],
  ['.githooks/custom-check', 'check', 'git-hook-file'],
  ['.husky/pre-push', '', 'git-hook-file'],
  ['hooks/pre-commit', '#!/usr/bin/env node', 'git-hook-file'],
  ['.husky/README.md', 'How Git hooks work'],
  ['.githooks/.gitkeep', ''],
  ['hooks/update', 'check', 'git-hook-file'],
  ['.pre-commit-config.yaml', 'repos: []', 'git-hook-file'],
  ['config/gitconfig', '[core]\n  hooksPath = tools/hooks', 'git-hook-registration'],
  [
    'config/native',
    '[hook "check"]\n  event = pre-commit\n  command = lint', 'git-hook-registration',
  ],
  ['config/other', '[core]\n  editor = code\n[demo]\n  hooksPath = notes'],
  ['src/ordinary.py', 'hooksPath = []'],
  [
    'setup.yml',
    'run: git config --local core.hooksPath custom', 'git-hook-registration',
  ],
  ['install.yml', 'run: npx husky install', 'git-hook-registration'],
  ['copy.yml', 'run: cp check ".git/hooks/pre-push"', 'git-hook-registration'],
  ['check.yml', 'run: git config --get core.hooksPath'],
  ['README.md', 'For example, git config core.hooksPath hooks'],
  ['.verdaccio/setup.sh', '', 'stored-shell-file'],
  ['node_modules/vendor/package.json', '{"scripts":{"test":"example"}}'],
  ['tools/skip.sh', '# nosemgrep', 'stored-shell-file'],
  ['package.json', '{"scripts":{}}', 'npm-scripts'],
  [
    'apps/demo-e2e/package.json',
    '{"name":"demo","scripts":{"prepare":"example"}}', 'npm-scripts',
  ],
  [
    'packages/mixed/package.json',
    '{"example":{"scripts":{}},"scripts":{}}', 'npm-scripts',
  ],
  [
    'packages/nested/package.json',
    '{"examples":[{"scripts":{}}],"other":{"scripts":{"task":"x"}}}',
  ],
  [
    'packages/doc/package.json',
    '{"description":"scripts","exports":{"husky":"./example.js"}}',
  ],
  ['specification.json', '{"scripts":{"build":"sample"}}'],
  [
    'packages/manager/package.json',
    '{"devDependencies":{"husky":"1"}}', 'npm-git-hook-manager',
  ],
  [
    'packages/hook-config/package.json',
    '{"simple-git-hooks":{}}', 'npm-git-hook-manager',
  ],
  ['packages/ordinary/package.json', '{"dependencies":{"typescript":"6.0.3"}}'],
];

describe('script injection rules', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'script-injection-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('flags script injection via shell files, Git hooks, and npm scripts', async () => {
    await copyFile(
      join(__dirname, '../../../.semgrepignore'),
      join(directory, '.semgrepignore'),
    );

    await Promise.all(cases.map(async ([file, content]) => {
      const path = join(directory, file);

      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content);
    }));

    const args = [
      'scan', '--config', __dirname, '--error', '--disable-nosem', '--max-target-bytes=0',
      '--disable-version-check', '--metrics=off',
      '--no-rewrite-rule-ids', '--json', '--quiet', '.',
    ];
    let scan = spawnSync('semgrep', args, { cwd: directory, encoding: 'utf8' });

    if ((scan.error as NodeJS.ErrnoException)?.code === 'ENOENT') {
      scan = spawnSync('docker', [
        'run', '--rm', '--pull=never', '--network=none',
        '--volume', `${directory}:${directory}:ro`, '--workdir', directory,
        '--volume', `${__dirname}:${__dirname}:ro`, '--entrypoint', 'semgrep',
        'codegena-pull-request-act:local', ...args,
      ], { encoding: 'utf8' });
    }

    if (scan.error) {
      throw scan.error;
    }

    if (scan.status !== 1) {
      throw new Error(scan.stderr || scan.stdout || 'Semgrep failed');
    }

    const { errors, results } = JSON.parse(scan.stdout) as {
      errors: unknown[];
      results: { path: string; check_id: string }[];
    };

    expect(errors).toEqual([]);

    const expected = cases.flatMap(([file, , rule]) => rule ? [`${file} ${rule}`] : []);
    const actual = results.map(({ path, check_id: rule }) => `${path} ${rule}`);

    expect(actual.toSorted()).toEqual(expected.toSorted());
  }, 30_000);
});
