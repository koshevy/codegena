import ejs from 'ejs';
import { createRequire } from 'node:module';

const template = createRequire(import.meta.url).resolve('#guard-template');

export function renderGuards(data: ejs.Data): string {
  let text = '';

  // These templates emit TypeScript, so interpolation preserves source characters.
  const options = {
    async: false,
    cache: true,
    strict: true,
    escape: (value: unknown) => String(value ?? ''),
  };

  // The parser needs its declaration synchronously during the visitor pass.
  ejs.renderFile(template, data, options, (err, value) => {
    if (err) {
      throw err;
    }
    text = value;
  });

  return text;
}
