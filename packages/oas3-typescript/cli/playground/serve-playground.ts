import { once } from 'node:events';
import { access, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { writePlaygroundReady, writePlaygroundStopped } from '../terminal-output';
import { openPlaygroundInBrowser } from './open-playground-in-browser';
import { servePlaygroundFile } from './serve-playground-file';

/**
 * Resolve assets relative to the installed executable, including npm package aliases.
 */
export async function getPlaygroundRoot(): Promise<string> {
  const assetUrl = new URL('./static/playground-mf-remote/', import.meta.url);
  const directory = fileURLToPath(assetUrl);

  try {
    await access(join(directory, 'index.html'));

    return await realpath(directory);
  }
  catch {
    throw new Error(
      'Playground assets are missing. In a checkout, run the build-cli target.',
    );
  }
}

/**
 * Keep the local graph available until Ctrl+C or a process manager requests shutdown.
 */
export async function servePlayground(
  root: string, digest: string, version: string, isSilent: boolean, port = 0,
): Promise<void> {
  const graphPath = `/tmp/${digest}.json`;
  const launchUrl = new URL('http://127.0.0.1/playground');
  const server = createServer((request, response) => {
    void servePlaygroundFile(root, launchUrl, graphPath, request, response);
  });

  launchUrl.searchParams.set('graph', graphPath);
  server.listen(port, launchUrl.hostname);

  try {
    await once(server, 'listening');
  }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EADDRINUSE') {
      throw new Error(
        [
          `Port ${port} is already in use. Pass another one with --port,`,
          'or --port=0 to pick a free port.',
        ].join(' '),
        { cause: error },
      );
    }

    throw error;
  }

  const address = server.address();

  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('Could not determine the local Playground port.');
  }

  launchUrl.port = String(address.port);

  const stop = (): void => {
    if (!server.listening) {
      return;
    }

    server.close();
    setTimeout(() => server.closeAllConnections(), 1000).unref();
  };

  // npm can forward a terminal signal after the HTTP server has already closed.
  // Keep both handlers installed until this CLI process exits.
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  if (!isSilent) {
    writePlaygroundReady(launchUrl.origin, version);
  }

  void openPlaygroundInBrowser(launchUrl.origin)
    .catch(() => null)
    .then((exitCode) => {
      if (!isSilent && exitCode !== 0 && server.listening) {
        process.stderr.write('Could not open a browser. Open the URL above manually.\n');
      }
    });

  await once(server, 'close');

  if (!isSilent) {
    writePlaygroundStopped();
  }
}
