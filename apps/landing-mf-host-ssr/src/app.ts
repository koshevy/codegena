import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';

import type { LandingBuild } from './landing-build';

export function createApp(
  { clientRoot, indexHtml, renderLanding }: LandingBuild,
  documentationRoot: string,
): Hono {
  const app = new Hono({ strict: false });

  app.get('/', async (context) => context.html(await renderLanding(context.req.raw)));

  app.get('/docs', (context, next) => {
    const url = new URL(context.req.url);

    return url.pathname === '/docs'
      ? context.redirect(`/docs/${url.search}`, 308)
      : next();
  });

  app.use(
    '/docs/*',
    async (context, next) => {
      await next();
      context.res.headers.set('X-Codegena-Docs', 'static');
    },
    serveStatic({
      root: documentationRoot,
      rewriteRequestPath: (path) => path.slice('/docs'.length),
    }),
  );

  app.use('*', serveStatic({ root: clientRoot }));

  app.get('/playground/:specUrl?', (context) => context.html(indexHtml));

  return app;
}
