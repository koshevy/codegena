import ejs from 'ejs';
import { createRequire } from 'node:module';

const template = createRequire(import.meta.url).resolve('#guard-template');

// These templates emit TypeScript, so interpolation preserves source characters.
const templateOptions = {
  async: false,
  cache: true,
  strict: true,
  escape: (value: unknown) => String(value ?? ''),
};

export function renderGuards(data: ejs.Data): string {
  let text = '';

  // The parser needs its declaration synchronously during the visitor pass.
  ejs.renderFile(template, data, templateOptions, (err, value) => {
    if (err) {
      throw err;
    }

    text = value;
  });

  return text;
}
