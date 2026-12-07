import { once } from 'node:events';

export async function openPlaygroundInBrowser(url: string): Promise<number | null> {
  const { default: open } = await import('open');
  const launcher = await open(url);
  const isRunning = launcher.exitCode === null && launcher.signalCode === null;

  if (isRunning) {
    await once(launcher, 'close');
  }

  return launcher.exitCode;
}
