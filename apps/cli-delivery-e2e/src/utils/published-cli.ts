import { runWorkspaceCommand } from './virtual-fs';

export const cliConsumer = '/tmp/cli-consumer';

export async function installPublishedCli(): Promise<void> {
  await runWorkspaceCommand('timeout', [
    '600', 'npm', 'install', '--prefix', cliConsumer, '--ignore-scripts',
    '@codegena/oas3-visitor-typescript@e2e',
  ], '/tmp');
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
