#!/usr/bin/env node

import { convertDocs } from '@codegena/util-agentic-ready-docs';
import { parseArgs } from 'node:util';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    'base-path': { type: 'string' },
    'site-path': { type: 'string', default: '/' },
  },
});

const [source, output, pattern] = positionals;

if (!source || !output || positionals.length > 3) {
  console.error([
    'Usage: agentic-ready-docs <source> <output> [glob]',
    '[--base-path path] [--site-path path]',
  ].join(' '));
  process.exitCode = 1;
}
else {
  const count = await convertDocs(source, output, pattern, {
    basePath: values['base-path'],
    sitePath: values['site-path'],
  });

  if (!count) {
    throw new Error(`No HTML files matched in ${source}.`);
  }

  process.stdout.write(`Wrote ${count} Markdown files to ${output}.\n`);
}
