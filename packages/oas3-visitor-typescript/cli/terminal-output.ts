import { basename } from 'node:path';

import { terminalColors } from './terminal-colors';

const colors = terminalColors(process.stderr);

export function writeGraphStart(schema: string, isSilent: boolean): void {
  if (isSilent) return;

  process.stderr.write(`Preparing the graph for ${colors.bold(basename(schema))}…\n`);
}

export function writePlaygroundReady(url: string, version: string): void {
  process.stderr.write([
    '',
    `${colors.cyan.bold('oas3ts Playground')} ${colors.inverse(` v${version} `)}`,
    'Your graph is ready. Opening it in your default browser…',
    colors.underline.cyan(url),
    '',
    `Press ${colors.bold('Ctrl+C')} to stop the local server.\n`,
  ].join('\n'));
}

export function writePlaygroundStopped(): void {
  if (process.stderr.isTTY) {
    process.stderr.write(`\n${colors.dim('─'.repeat(process.stderr.columns))}\n`);
  }

  process.stderr.write(`${colors.green.bold('✓ Playground stopped.')} Goodbye!\n`);
}
