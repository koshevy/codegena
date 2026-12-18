import ansiColors from 'ansi-colors';
import type { WriteStream } from 'node:tty';

/**
 * Honor the color settings of the output stream, including redirected output.
 */
export function terminalColors(stream: WriteStream): typeof ansiColors {
  const colors = ansiColors.create();
  const forceColor = process.env['FORCE_COLOR'];
  const hasColorTerminal = !!stream.isTTY && process.env['TERM'] !== 'dumb';

  colors.enabled = !process.env['NO_COLOR']
    && (forceColor === undefined ? hasColorTerminal : forceColor !== '0');

  return colors;
}
