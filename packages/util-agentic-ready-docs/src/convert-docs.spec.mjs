import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { convertDocs } from './index.mjs';
import { renderMarkdown } from './render-markdown.mjs';

test('mirrors the matched HTML paths without overwriting the sources', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'agentic-ready-docs-'));

  t.after(() => rm(root, { recursive: true, force: true }));

  const source = join(root, 'html');
  const output = join(root, 'markdown');
  const guide = join(source, 'guide');
  const html = '<html><body><main><h1>Guide</h1><p>Read this.</p></main></body></html>';

  await mkdir(guide, { recursive: true });
  await Promise.all([
    writeFile(join(source, 'index.html'), html),
    writeFile(join(guide, 'index.html'), html),
    writeFile(join(guide, 'ignored.html'), html),
  ]);

  assert.equal(await convertDocs(source, output, '**/index.html'), 2);
  assert.deepEqual(await readdir(join(output, 'guide')), ['index.md']);
  assert.equal(await readFile(join(source, 'index.html'), 'utf8'), html);

  const markdown = await readFile(join(output, 'index.md'), 'utf8');

  assert.equal(markdown, '# Guide\n\nRead this.\n');
  assert.equal(await convertDocs(source, output, '**/missing.html'), 0);
  await assert.rejects(convertDocs(source, output, '../*.html'), RangeError);
});

test('keeps static answers, tab headings, links and highlighted code lines', () => {
  const markdown = renderMarkdown(`
    <html><body>
      <nav>Navigation</nav>
      <main>
        <h1>Example</h1>
        <h2><noscript>Question</noscript><button>Question</button></h2>
        <p>Visit <a href="/guide">the guide</a>.</p>
        <div role="tabpanel" hidden>
          <noscript><h3>Output</h3></noscript>
          <pre aria-label="ts code example"><code><span data-line="1">type A = 1;</span>
          <span data-line="2">type B = 2;</span></code></pre>
        </div>
      </main>
      <script>throw new Error('No scripts')</script>
    </body></html>
  `);

  assert.equal(markdown, [
    '# Example',
    '',
    '## Question',
    '',
    'Visit [the guide](/guide).',
    '',
    '### Output',
    '',
    '```ts',
    'type A = 1;',
    'type B = 2;',
    '```',
    '',
  ].join('\n'));
});

test('converts an article fragment without a document wrapper', () => {
  const article = '<article><h1>Install</h1><p>Run <code>npm ci</code>.</p></article>';

  assert.equal(renderMarkdown(article), '# Install\n\nRun `npm ci`.\n');
});

test('keeps table cells under their column headings', () => {
  const markdown = renderMarkdown(`
    <html><body><main><h1>Features</h1>
      <table>
        <thead><tr><th>Tool</th><th>Result</th></tr></thead>
        <tbody><tr><td>Codegena</td><td>Supported</td></tr></tbody>
      </table>
    </main></body></html>
  `);

  assert.ok(markdown.includes('| Tool | Result |'));
  assert.ok(markdown.includes('| Codegena | Supported |'));
});

test('keeps literal pipes, empty icons and multiline content in their cells', () => {
  const markdown = renderMarkdown(`
    <main><h1>Types</h1><table>
      <thead><tr><th>Icon</th><th>Input | schema</th><th>Type</th></tr></thead>
      <tbody>
        <tr>
          <td><div aria-hidden="true"><svg></svg></div></td>
          <td><code>^(GET|POST)$</code></td>
          <td><code>'GET' | 'POST'</code></td>
        </tr>
        <tr><td></td><td><p>A</p><p>B</p></td><td>One<br>Two</td></tr>
        <tr><td></td><td><code>a&#92;|b</code></td><td>Next</td></tr>
      </tbody>
    </table><pre><code>one | two</code></pre></main>
  `);

  assert.equal(markdown, [
    '# Types',
    '',
    String.raw`| Icon | Input \| schema | Type |`,
    '| --- | --- | --- |',
    '|  | `^(GET\\|POST)$` | `\'GET\' \\| \'POST\'` |',
    '|  | A B | One Two |',
    String.raw`|  | <code>a\\\|b</code> | Next |`,
    '',
    '```',
    'one | two',
    '```',
    '',
  ].join('\n'));
});

test('labels panels by their tab controls and preserves an existing heading once', () => {
  const markdown = renderMarkdown(`
    <main><h1>Files</h1>
      <div role="tablist">
        <button role="tab" aria-controls=":r1:">page.ts</button>
        <button role="tab" aria-controls=":r2:">worker.ts<style>.tab {}</style></button>
        <button role="tab" aria-controls=":r3:">Output</button>
      </div>
      <div role="tabpanel" id=":r2:"><p>Worker entry</p></div>
      <div role="tabpanel" id=":r1:" hidden><p>Browser entry</p></div>
      <div role="tabpanel" id=":r3:" hidden>
        <noscript><h4>Output</h4></noscript><p>Result</p>
      </div>
    </main>
  `);

  assert.equal(markdown, [
    '# Files',
    '#### worker.ts',
    'Worker entry',
    '#### page.ts',
    'Browser entry',
    '#### Output',
    'Result\n',
  ].join('\n\n'));
});

test('keeps plugin status separate from the linked name and description', () => {
  const markdown = renderMarkdown(`
    <main><h1>Plugins</h1>
      <a href="/ky"><span class="DocsHome__label">Ky</span><span class="MuiChip-root">
        <span class="MuiChip-label">Soon</span>
      </span><span class="DocsHome__description">Typed requests.</span></a>
    </main>
  `);

  assert.equal(markdown, '# Plugins\n\n[Ky](/ky) — Soon — Typed requests.\n');
});

test('links to published Markdown under the configured base path', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'agentic-ready-docs-'));

  t.after(() => rm(root, { recursive: true, force: true }));

  const output = join(root, 'assets', 'md');
  const guide = join(root, 'guide');

  await mkdir(guide);
  await writeFile(join(root, 'index.html'), `
    <main><h1>Home</h1><a id="start"></a><p>First steps</p>
    <noscript><ul><li id="milestone">Milestone</li></ul></noscript></main>
  `);
  await writeFile(join(guide, 'index.html'), `
    <main><h1>Guide</h1>
      <p><a href="/docs/?lang=en#start">Home</a>
        <a href="../index.html">Parent</a>
        <a href="/docs/#milestone">Progress</a>
        <a href="/docs/guide">Guide</a>
        <a href="#example">Example</a>
        <a href="/docs/file.pdf">File</a>
        <a href="https://example.org/docs/">External</a>
        <a href="/docs/missing">Missing</a></p>
      <pre><code>/docs/guide</code></pre>
    </main>
  `);

  await convertDocs(root, output, '**/index.html', {
    sitePath: '/docs/',
    basePath: '/docs/assets/md/',
  });

  const markdown = await readFile(join(output, 'guide', 'index.md'), 'utf8');

  const home = await readFile(join(output, 'index.md'), 'utf8');

  assert.ok(home.includes('<a id="start"></a>'));
  assert.ok(home.includes('<a id="milestone"></a>'));
  assert.ok(markdown.includes('[Progress](/docs/assets/md/index.md#milestone)'));
  assert.ok(markdown.includes('[Home](/docs/assets/md/index.md?lang=en#start)'));
  assert.ok(markdown.includes('[Parent](/docs/assets/md/index.md)'));
  assert.ok(markdown.includes('[Guide](/docs/assets/md/guide/index.md)'));
  assert.ok(markdown.includes('[Example](#example)'));
  assert.ok(markdown.includes('[File](/docs/file.pdf)'));
  assert.ok(markdown.includes('[External](https://example.org/docs/)'));
  assert.ok(markdown.includes('[Missing](/docs/missing)'));
  assert.ok(markdown.includes('```\n/docs/guide\n```'));
});

test('separates home links from descriptions and preserves multiline commands', () => {
  const markdown = renderMarkdown(`
    <main><h1>Docs</h1>
      <a href="/guide">Guide<span class="DocsHome__description">Start here</span></a>
      <div class="DocsTerminal__prompt">
        <span class="DocsTerminal__promptName">$</span> cat &lt;&lt;'EOF'
required: [id, name]
EOF</div>
      <div class="DocsTerminal__prompt">
        <span class="DocsTerminal__promptName">$</span>
      </div>
    </main>
  `);

  assert.ok(markdown.includes('[Guide](/guide) — Start here'));
  assert.ok(markdown.includes('```sh\ncat <<\'EOF\'\nrequired: [id, name]\nEOF\n```'));
  assert.ok(!markdown.includes('$'));
});
