import { runWindowsWorkspaceCommand, runWorkspaceCommand } from './virtual-fs';
import { getCustomCliParams } from '../expected-custom-cli-params';

export const cliConsumer = '/tmp/cli-consumer';

export async function installPublishedCli(windowsNpmCli?: string): Promise<void> {
  await runWorkspaceCommand('timeout', [
    '600', 'npm', 'install', '--prefix', cliConsumer, '--ignore-scripts',
    '@codegena/oas3-typescript@e2e',
  ], '/tmp');

  if (getCustomCliParams().dontSkipTestsForWindows) {
    if (!windowsNpmCli) {
      throw new Error('WIN_NODE_DIR is required for the Windows delivery tests.');
    }

    await runWindowsWorkspaceCommand('node', [
      windowsNpmCli, 'install', '--ignore-scripts', '@codegena/oas3-typescript@e2e',
      '@codegena/oas3-typescript-plugin-ajv@e2e',
    ]);
  }
}

export function runPublishedCli(
  args: string[],
  cwd = cliConsumer,
  env: string[] = [],
): ReturnType<typeof runWorkspaceCommand> {
  return runWorkspaceCommand('env', [
    ...env, 'npx', '--offline', '--prefix', cliConsumer, '--', 'oas3ts', ...args,
  ], cwd);
}
