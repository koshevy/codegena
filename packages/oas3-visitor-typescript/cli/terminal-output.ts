import { terminalColors } from './terminal-colors';

const colors = terminalColors(process.stderr);

export function writeRootHelpExample(): void {
  const stdoutColors = terminalColors(process.stdout);
  const schemaUrl = [
    'https://raw.githubusercontent.com/koshevy/codegena/',
    'refs/heads/codegena-4.x/packages/oas3-example-specs/',
    'specifications/oas3-glide.json',
  ].join('');
  const command = [
    'npx oas3ts graph',
    `  ${schemaUrl}`,
    '  --format=web',
    '  --plugins="@codegena-preview/oas3-visitor-typescript-plugins/ajv-validators"',
  ].join(' \\\n');

  process.stdout.write([
    '',
    'Want to see how it works?',
    'Try this command:',
    stdoutColors.cyan(command),
    '',
    '',
  ].join('\n'));
}

export function writeGraphStart(fileName: string, isSilent: boolean): void {
  if (isSilent) {
    return;
  }

  process.stderr.write(`Preparing the graph for ${colors.bold(fileName)}…\n`);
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
