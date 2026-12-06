import { once } from 'node:events';

async function getBrowserLauncherExitCode(url: string): Promise<number | null> {
  const { default: open } = await import('open');
  const launcher = await open(url);
  const isRunning = launcher.exitCode === null && launcher.signalCode === null;

  if (isRunning) await once(launcher, 'close');

  return launcher.exitCode;
}

export async function openPlaygroundInBrowser(url: string): Promise<void> {
  let exitCode: number | null;

  try {
    exitCode = await getBrowserLauncherExitCode(url);
  }
  catch {
    exitCode = null;
  }

  if (exitCode !== 0) {
    process.stderr.write('Could not open a browser. Open the URL above manually.\n');
  }
}
