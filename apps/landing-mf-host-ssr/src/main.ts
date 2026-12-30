import { serve } from '@hono/node-server';
import { createMiddleware } from 'hono/factory';
import { createHash } from 'node:crypto';

import { createApp } from './app';
import { environment } from './environment';
import { loadLandingBuild } from './load-landing-build';

const resetId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const resetScript = 'window.location.replace(\'/\' + window.location.search)';
const resetScriptHash = createHash('sha256').update(resetScript).digest('base64');
const resetPolicy = [
  'default-src \'none\'',
  'frame-ancestors \'none\'',
  `script-src 'sha256-${resetScriptHash}'`,
].join('; ');

const safariResetAuth = createMiddleware(async (context, next) => {
  context.header('Content-Security-Policy', resetPolicy);
  context.header('X-Frame-Options', 'DENY');
  context.header('X-Content-Type-Options', 'nosniff');

  const { hostname, searchParams } = new URL(context.req.url);
  const fetchSite = context.req.header('Sec-Fetch-Site');

  if (
    hostname !== '127.0.0.1'
    || !resetId.test(searchParams.get('safariE2e') ?? '')
    || (fetchSite && fetchSite !== 'none' && fetchSite !== 'same-origin')
  ) {
    return context.notFound();
  }

  context.header('Cache-Control', 'no-store');
  context.header('Clear-Site-Data', '"cookies", "storage"');

  return next();
});

async function startServer(): Promise<void> {
  const build = await loadLandingBuild(environment);
  const app = await createApp(build, environment.documentationRoot);

  if (environment.isSafariE2E) {
    app.get('/__safari-e2e/reset', safariResetAuth, (context) => (
      // Safari clears storage on a document response before the Landing starts.
      context.html(`<!doctype html><meta charset="utf-8">
        <script>${resetScript}</script>`)
    ));
  }

  serve({
    fetch: app.fetch,
    hostname: environment.hostname,
    port: environment.port,
  });
}

void startServer();
