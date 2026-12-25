import type { DevModeEnv } from '@codegena/util-dev-mode';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
  type StaticHandler,
} from 'react-router-dom';

import bundleWarmupConfig from '../bundle-warmup';
import {
  AppProviders,
  createApplicationRoute,
  createHomeRoute,
} from './app';
import { LandingPageRoute, renderPreviewBlock } from './app/landing-page';
import { FeatureOverview } from './app/landing-page/feature-overview';
import { Footer } from './app/landing-page/footer';
import { Infographics } from './app/landing-page/ideology';

const preview = {
  renderedSections: renderPreviewBlock('sections', (
    <>
      <FeatureOverview />
      <Infographics />
    </>
  )),
  renderedFooter: renderPreviewBlock('footer', <Footer />),
};

export const warmupManifestPath = bundleWarmupConfig.manifestPath;

async function renderRequest(
  handler: StaticHandler,
  request: Request,
): Promise<string> {
  const context = await handler.query(request);

  if (context instanceof Response || context.errors) {
    throw new Error('Unable to render the landing route.');
  }

  const requestUrl = new URL(request.url);
  const devModeEnv: DevModeEnv = {
    isDevMode: false,
    isTestingMode: requestUrl.searchParams.get('testingMode') === 'true',
  };

  const router = createStaticRouter(handler.dataRoutes, context);

  return renderToString(
    <StrictMode>
      <AppProviders devModeEnv={devModeEnv}>
        <StaticRouterProvider
          context={context}
          hydrate={false}
          router={router}
        />
      </AppProviders>
    </StrictMode>,
  );
}

export function createLandingRenderer(
  appBuildId: string,
  indexHtml: string,
): (request: Request) => Promise<string> {
  // Rspack supplies the page and its hashed assets. Only the app root varies by URL.
  const [before, after, duplicate] = indexHtml.split('<div id="root"></div>');

  if (after === undefined || duplicate !== undefined) {
    throw new Error('The Landing page needs one empty app root.');
  }

  const pageStart = before.replace('<body class="GlobalCSS__preloading">', '<body>')
    + '<div id="root" data-server-rendered="true">';

  const renderedLanding = <LandingPageRoute preview={preview} />;
  const home = createHomeRoute(renderedLanding);
  const layout = createApplicationRoute({
    ...bundleWarmupConfig.warmupGroups,
    appBuildId,
  }, [home]);
  const handler = createStaticHandler([layout]);

  return async (request) => {
    const content = await renderRequest(handler, request);

    return `${pageStart}${content}</div>${after}`;
  };
}
