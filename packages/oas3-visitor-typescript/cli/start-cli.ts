import { runCli } from './run-cli';
import { terminalColors } from './terminal-colors';

void runCli().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  const colors = terminalColors(process.stderr);

  process.stderr.write(`${colors.red.bold('oas3ts:')} ${message}\n`);
  process.exitCode = 1;
});
