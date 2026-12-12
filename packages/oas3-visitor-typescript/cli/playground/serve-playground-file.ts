import { open, realpath, type FileHandle } from 'node:fs/promises';
import type { IncomingMessage, OutgoingHttpHeaders, ServerResponse } from 'node:http';
import { extname, join, relative } from 'node:path';
import { pipeline } from 'node:stream/promises';

const mediaTypes = new Map(Object.entries({
  '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.json': 'application/json', '.jsonc': 'text/plain', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
}));

const contentPolicy = [
  'script-src \'self\'', 'connect-src \'self\'', 'worker-src \'self\' blob:',
  'img-src \'self\' data: blob:', 'font-src \'self\' data:', 'frame-ancestors \'none\'',
  'object-src \'none\'', 'base-uri \'self\'',
].join('; ');

function headers(
  response: ServerResponse, status: number, extra?: OutgoingHttpHeaders,
): ServerResponse {
  return response.writeHead(status, {
    'Content-Security-Policy': contentPolicy,
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Cache-Control': 'no-store',
    ...extra,
  });
}

function getAssetPath(url: URL, graphPath: string): string | undefined {
  if (url.pathname === '/playground' || url.pathname.startsWith('/playground/')) {
    return 'index.html';
  }

  const path = decodeURIComponent(url.pathname);
  const parts = path.slice(1).split('/');
  const isPrivate = parts[0]?.toLowerCase() === 'tmp' && path !== graphPath;

  const isInvalid = parts.some((part) => (
    !part || part.startsWith('.') || part.endsWith('.') || part.endsWith(' ')
  )) || /[\\:\0]/.test(path);

  if (isPrivate || isInvalid) {
    return undefined;
  }

  return parts.join('/');
}

async function sendFile(
  file: FileHandle, path: string, method: string, response: ServerResponse,
): Promise<void> {
  const info = await file.stat();

  if (!info.isFile()) {
    headers(response, 404).end();

    return;
  }

  headers(response, 200, {
    'Content-Length': info.size,
    'Content-Type': mediaTypes.get(extname(path)) ?? 'application/octet-stream',
  });

  if (method === 'HEAD') {
    response.end();
  }
  else {
    await pipeline(file.createReadStream({ autoClose: false }), response);
  }
}

async function sendAsset(
  root: string, launchUrl: URL, graphPath: string,
  request: IncomingMessage, response: ServerResponse,
): Promise<void> {
  if (request.headers.host !== launchUrl.host) {
    headers(response, 403).end();

    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    headers(response, 405, { Allow: 'GET, HEAD' }).end();

    return;
  }

  const url = new URL(request.url ?? '/', launchUrl);

  if (url.origin !== launchUrl.origin) {
    headers(response, 403).end();

    return;
  }

  if (url.pathname === '/') {
    headers(response, 302, { Location: launchUrl.href }).end();

    return;
  }

  const asset = getAssetPath(url, graphPath);

  if (!asset) {
    headers(response, 404).end();

    return;
  }

  const path = join(root, asset);
  const resolved = await realpath(path);

  if (relative(path, resolved)) {
    headers(response, 404).end();

    return;
  }

  const file = await open(resolved);

  try {
    await sendFile(file, path, request.method, response);
  }
  finally {
    await file.close();
  }
}

/**
 * Serve the built browser assets and only the graph selected by this CLI process.
 */
export async function servePlaygroundFile(
  root: string, launchUrl: URL, graphPath: string,
  request: IncomingMessage, response: ServerResponse,
): Promise<void> {
  try {
    await sendAsset(root, launchUrl, graphPath, request, response);
  }
  catch (error) {
    if (response.headersSent) {
      response.destroy();

      return;
    }

    if (error instanceof URIError || error instanceof TypeError) {
      headers(response, 400).end();

      return;
    }

    const isMissing = error instanceof Error && 'code' in error
      && (error.code === 'ENOENT' || error.code === 'ENOTDIR');

    headers(response, isMissing ? 404 : 500).end();
  }
}
