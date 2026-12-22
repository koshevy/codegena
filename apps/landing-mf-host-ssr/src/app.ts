import { serveStatic } from '@hono/node-server/serve-static';
import { type Context, Hono } from 'hono';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { LandingBuild } from './landing-build';

function isDocsRedirect(entry: unknown): entry is [string, string] {
  return Array.isArray(entry)
    && entry.length === 2
    && entry.every((path: unknown) => (
      typeof path === 'string' && path.startsWith('/docs/')
    ));
}

function permanentRedirect(
  context: Context,
  destination: string,
  requestUrl = new URL(context.req.url),
): Response {
  const { pathname, hash } = new URL(destination, requestUrl);

  // Browsers inherit the original fragment when Location has no fragment.
  return context.redirect(`${pathname}${requestUrl.search}${hash}`, 308);
}

export async function createApp(
  { clientRoot, renderLanding }: LandingBuild,
  documentationRoot: string,
): Promise<Hono> {
  const manifest = await readFile(join(documentationRoot, 'redirects.json'), 'utf8');
  const entries: unknown = JSON.parse(manifest);

  const isValid = Array.isArray(entries)
    && entries.every((entry: unknown) => isDocsRedirect(entry));

  if (!isValid) {
    throw new TypeError('Invalid Docs redirect manifest.');
  }

  const redirects = new Map(entries);
  const app = new Hono({ strict: false });

  app.get('/', async (context) => context.html(await renderLanding(context.req.raw)));

  app.get('/index.html', (context) => permanentRedirect(context, '/'));
  app.get('/llms.txt', (context) => permanentRedirect(context, '/docs/llms.txt'));
  app.get('/sitemap.xml', serveStatic({ root: documentationRoot }));
  app.get('/docs/sitemap.xml', (context) => permanentRedirect(context, '/sitemap.xml'));

  app.get('/docs', (context, next) => {
    const url = new URL(context.req.url);

    return url.pathname === '/docs'
      ? permanentRedirect(context, '/docs/', url)
      : next();
  });

  // Build artifacts are never standalone pages.
  app.on(
    'GET',
    [
      '/docs/404.html',
      '/docs/redirects.json',
      '/playground.html',
      '/playground-session.html',
    ],
    (context) => context.notFound(),
  );

  app.get(
    '/docs/*',
    async (context, next) => {
      const destination = redirects.get(context.req.path);

      if (destination) {
        context.res = permanentRedirect(context, destination);
      }
      else {
        await next();
      }

      if (context.res.ok && context.req.path.endsWith('.md')) {
        context.header('Content-Type', 'text/markdown; charset=utf-8');
      }

      context.res.headers.set('X-Codegena-Docs', 'static');
    },
    serveStatic({
      root: documentationRoot,
      rewriteRequestPath: (path) => path.slice('/docs'.length),
    }),
    async (context) => {
      if (context.req.path.startsWith('/docs/assets/')) {
        return context.notFound();
      }

      const page = await readFile(join(documentationRoot, '404.html'), 'utf8');

      return context.html(page, 404);
    },
  );

  app.use('*', serveStatic({ root: clientRoot }));

  app.get('/playground', serveStatic({ root: clientRoot, path: 'playground.html' }));
  app.get(
    '/playground/:specUrl',
    async (context, next) => {
      await next();
      context.res.headers.set('X-Robots-Tag', 'noindex');
    },
    serveStatic({ root: clientRoot, path: 'playground-session.html' }),
  );

  return app;
}
