import { greetingOutput } from './greeting-output';

/* eslint-disable no-control-regex -- SGR codes start with the escape character. */

// The greeting draws blocks as bright cyan background behind spaces.
const blockRunPattern = /\u{1B}\[106m( +)\u{1B}\[49m/gu;
const sgrPattern = /\u{1B}\[[\d;]*m/gu;

// Rows 3–8 of the greeting box hold the wordmark, between the box borders.
const firstWordmarkRow = 3;
const wordmarkRowCount = 6;

/**
 * The CODEGENA wordmark from the CLI greeting, as plain text without the box.
 */
export const wordmarkRows = greetingOutput
  .split('\n')
  .slice(firstWordmarkRow, firstWordmarkRow + wordmarkRowCount)
  .map((row) => row
    .replaceAll(blockRunPattern, (_, spaces: string) => '█'.repeat(spaces.length))
    .replaceAll(sgrPattern, '')
    .slice(2, -2)
    .trimEnd());
