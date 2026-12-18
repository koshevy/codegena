import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { reviewCodeStyle } from './review-code-style.mjs';

test('rejects blank lines between branches of the same conditional', () => {
  const source = [
    'if (node.type === "reference") {',
    '  children.push(node.ref, node.mixin);',
    '}',
    '',
    'else if (node.type === "structure") {',
    '  children.push(...Object.values(node.properties));',
    '}',
    '',
    'else {',
    '  children.push(node.mixin);',
    '}',
  ].join('\n');

  const findings = reviewCodeStyle('render-children.ts', source);

  assert.deepEqual(findings.map(({ ruleId, line, severity }) => (
    { ruleId, line, severity }
  )), [
    { ruleId: 'review/if-else-spacing', line: 5, severity: 2 },
    { ruleId: 'review/if-else-spacing', line: 9, severity: 2 },
  ]);

  const joinedBranches = source.replaceAll('}\n\nelse', '}\nelse');

  assert.deepEqual(reviewCodeStyle('render-children.ts', joinedBranches), []);
});

test('flags independent multiline declarations in the barrel renderer', () => {
  const source = [
    'const barrelsByFile = new Map(barrels.flatMap((barrel) => (',
    '  barrel.operationFiles.map((fileName) => [fileName, barrel])',
    ')));',
    'const groupsInBarrels = new Set(',
    '  barrels.flatMap(({ sourceGroups }) => sourceGroups),',
    ');',
  ].join('\n');

  const findings = reviewCodeStyle('render-separated-groups.ts', source);

  assert.deepEqual(findings.map(({ ruleId, line, severity }) => (
    { ruleId, line, severity }
  )), [
    { ruleId: 'review/declaration-spacing', line: 4, severity: 1 },
  ]);

  const separatedDeclarations = source.replace(
    '\nconst groupsInBarrels',
    '\n\nconst groupsInBarrels',
  );

  const separatedFindings = reviewCodeStyle(
    'render-separated-groups.ts',
    separatedDeclarations,
  );

  assert.deepEqual(separatedFindings, []);
});

test('permits adjoining dependent declarations and related short declarations', () => {
  const source = [
    'const { fileName: name } = renderFile({',
    '  source,',
    '});',
    'const path = resolve(name);',
    '',
    'const itemCount = files.length;',
    'const hasFiles = itemCount > 0;',
  ].join('\n');

  assert.deepEqual(reviewCodeStyle('render.ts', source), []);
});

test('recognizes dependency names only when the initializer reads the binding', () => {
  const source = [
    'const fileName = resolve(',
    '  directory,',
    '  name,',
    ');',
    'const rawName = options.fileName;',
  ].join('\n');

  const [finding] = reviewCodeStyle('render.ts', source);

  assert.equal(finding?.ruleId, 'review/declaration-spacing');
});

test('ignores blank lines inside a comment between branches', () => {
  const source = [
    'if (enabled) {',
    '  start();',
    '}',
    '/* A comment',
    '',
    ' * describing the alternative.',
    ' */',
    'else {',
    '  stop();',
    '}',
  ].join('\n');

  assert.deepEqual(reviewCodeStyle('render.js', source), []);
});

test('does not count space inside a comment as a statement separator', () => {
  const source = [
    'function render() {',
    '  prepare();',
    '  /* comment',
    '',
    '   * about the result */',
    '  return draw();',
    '}',
  ].join('\n');

  const [finding] = reviewCodeStyle('render.ts', source);

  assert.equal(finding?.ruleId, 'review/statement-spacing');
  assert.equal(finding?.line, 6);
});

test('checks independent conditionals and returns in the same block', () => {
  const source = [
    'function render() {',
    '  if (first) { setup(); }',
    '  if (second) { prepare(); }',
    '  return draw();',
    '}',
  ].join('\n');

  const findings = reviewCodeStyle('render.ts', source);

  assert.deepEqual(findings.map(({ ruleId, line }) => ({ ruleId, line })), [
    { ruleId: 'review/statement-spacing', line: 3 },
    { ruleId: 'review/statement-spacing', line: 4 },
  ]);
});

test('requires multiple JSX props and the closing bracket on separate lines', () => {
  const source = 'const output = <Button role="menuitem" disabled />;';

  const [finding] = reviewCodeStyle('render.tsx', source);

  assert.equal(finding?.ruleId, 'review/jsx-prop-layout');

  const wrapped = [
    'const output = <Button',
    '  role="menuitem"',
    '  disabled',
    '/>;',
  ].join('\n');

  assert.deepEqual(reviewCodeStyle('render.tsx', wrapped), []);
});

test('requires the closing bracket on its own line after a long JSX prop', () => {
  const source = [
    'const output = <Button',
    '  aria-label="Inspect the generated API specification" />;',
  ].join('\n');

  const [finding] = reviewCodeStyle('render.tsx', source);

  assert.equal(finding?.ruleId, 'review/jsx-prop-layout');
});

function createTestRepository(context) {
  const directory = mkdtempSync(join(tmpdir(), 'code-style-review-'));

  context.after(() => rmSync(directory, { recursive: true }));
  execFileSync('git', ['init', '--quiet'], { cwd: directory });

  return directory;
}

function runReview(directory) {
  const runner = fileURLToPath(new URL('./review-uncommitted.mjs', import.meta.url));

  return spawnSync(process.execPath, [runner], {
    cwd: directory,
    encoding: 'utf8',
  });
}

test('audits staged and working copies and inventories untracked paths', (context) => {
  const directory = createTestRepository(context);

  const stagedFile = join(directory, 'staged example.ts');
  const untrackedFile = join(directory, 'untracked.jsx');
  const manualFile = join(directory, 'guide.md');

  writeFileSync(stagedFile, 'if (ready) { start(); }\n\nelse { stop(); }\n');
  execFileSync('git', ['add', '--', 'staged example.ts'], { cwd: directory });
  writeFileSync(stagedFile, 'if (ready) { start(); }\nelse { stop(); }\n');
  writeFileSync(untrackedFile, 'const output = <Button role="menuitem" disabled />;\n');
  writeFileSync(manualFile, '# Guide\n');

  const result = runReview(directory);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /staged example\.ts:3:6 \[staged\] error/u);
  assert.match(result.stderr, /untracked\.jsx:1:16 \[working tree\] error/u);
  assert.match(result.stderr, /3 source versions from 2 files/u);
  assert.match(result.stderr, /staged example\.ts \[working tree, staged\]/u);
  assert.match(result.stderr, /Manual review only \(1\):\n {2}guide\.md/u);
});

test('reviews staged source behind a working-tree symlink', {
  skip: process.platform === 'win32',
}, (context) => {
  const directory = createTestRepository(context);
  const file = join(directory, 'source.ts');

  writeFileSync(file, 'if (ready) { start(); }\n\nelse { stop(); }\n');
  execFileSync('git', ['add', '--', 'source.ts'], { cwd: directory });
  rmSync(file);
  symlinkSync('missing.ts', file);

  const result = runReview(directory);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /source\.ts:3:6 \[staged\] error/u);
  assert.match(
    result.stderr,
    /Manual review only \(1\):\n {2}source\.ts \[working tree\]/u,
  );
});

const styledForms = [
  ['tagged template', 'const Label = styled(Box)`', '`;'],
  ['expression callback', 'const Label = styled(Box)(({ theme }) => `', '`);'],
  ['logical callback', 'const Label = styled(Box)(({ theme }) => on && `', '`);'],
  ['typed callback', 'const Label = styled(Box)(({ theme }) => (`', '` as const));'],
  ['returning callback', 'const Label = styled(Box)(({ theme }) => { return `', '`; });'],
];

styledForms.forEach(([name, opening, closing]) => {
  test('requires a root selector in a styled ' + name, () => {
    const source = [
      'import { styled } from \'@mui/material/styles\';',
      '',
      '// language=postcss',
      opening,
      `  color: \${theme.palette.text.secondary};`,
      closing,
    ].join('\n');

    const findings = reviewCodeStyle('label.styles.tsx', source);

    assert.deepEqual(findings.map(({ ruleId, line, column, severity }) => (
      { ruleId, line, column, severity }
    )), [{ ruleId: 'review/styled-root-declarations', line: 5, column: 3, severity: 2 }]);

    const wrapped = source
      .replace('  color:', '  & {\n    color:')
      .replace(';\n' + closing, ';\n  }\n' + closing);

    assert.deepEqual(reviewCodeStyle('label.styles.tsx', wrapped), []);
  });
});

test('checks grouping at-rules while preserving declared selectors', () => {
  const source = [
    'import { styled as style } from \'@mui/material/styles\';',
    '',
    'const Label = style(Box)`',
    '  @media (width > 30rem) {',
    '    color: teal;',
    '  }',
    '  &:hover { color: purple; }',
    '  @font-face { font-family: Label; src: url(label.woff2); }',
    '`;',
  ].join('\n');

  const findings = reviewCodeStyle('label.styles.tsx', source);

  assert.deepEqual(findings.map(({ ruleId, line }) => ({ ruleId, line })), [
    { ruleId: 'review/styled-root-declarations', line: 5 },
  ]);
});
