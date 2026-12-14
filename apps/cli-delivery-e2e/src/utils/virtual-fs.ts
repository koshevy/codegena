import { runCommandInDocker } from '@codegena/infr-nx/utils';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

import { getCustomCliParams } from '../expected-custom-cli-params';

const execute = promisify(execFile);
const cwd = resolve(__dirname, '../..');
const { dontSkipTestsForWindows, skipShootDownVirtualFs } = getCustomCliParams();
const compose = [
  'compose',
  ...(dontSkipTestsForWindows ? ['--profile', 'windows'] : []),
];

function runCompose(...args: string[]): Promise<{ stdout: string; stderr: string }> {
  return execute('docker', [...compose, ...args], { cwd, timeout: 600_000 });
}

export async function prepareVirtualFs(): Promise<void> {
  await runCompose('up', '--build', '--wait', '--wait-timeout', '60');
}

export async function shootDownVirtualFs(): Promise<void> {
  if (skipShootDownVirtualFs) {
    return;
  }

  await runCompose('down', '--volumes');
}

export function runWorkspaceCommand(
  command: string,
  args: string[],
  workdir: string,
): Promise<{ stdout: string; stderr: string }> {
  return runCompose(
    'exec', '-T', '--interactive=false', '--workdir', workdir, 'workspace',
    command, ...args,
  );
}

export async function runWindowsWorkspaceCommand(
  command: string,
  args: string[],
): Promise<{ stdout: string; stderr: string }> {
  // Wine needs a TTY even when Jest captures the Windows command's output.
  const { stdout } = await runCompose('ps', '--quiet', 'workspace-windows');

  return runCommandInDocker(stdout.trim(), command, args, { tty: true });
}
