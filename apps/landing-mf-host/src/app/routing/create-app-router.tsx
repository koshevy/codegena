import { createElement, type ReactElement } from 'react';
import {
  createBrowserRouter,
  type LoaderFunctionArgs,
  redirect,
  redirectDocument,
} from 'react-router-dom';

import type { ApplicationLayoutProps } from './application-layout';
import { createApplicationRoute } from './application-route';
import { createHomeRoute } from './home-route';
import { hasSavedScrollPositions } from './landing-scroll-position';
import { RouteError } from './route-error';
import type { LoadDocumentationRemote } from '../documentation';
import { defaultPlaygroundPath } from '../playground-examples';
import type { LoadPlaygroundRemote } from '../playground-remote';

function redirectToPlayground({ request }: LoaderFunctionArgs): Response {
  const url = new URL(request.url);

  return redirect(`${defaultPlaygroundPath}${url.search}`);
}

interface CreateAppRouterOptions extends ApplicationLayoutProps {
  shouldCheckStaticDocs: boolean;
  initialLanding?: ReactElement;
  loadDocumentation: LoadDocumentationRemote;
  loadPlayground: LoadPlaygroundRemote;
}

/**
 * One browser history owns the landing page, articles, and specification sessions.
 */
export function createAppRouter({
  appBuildId,
  shouldCheckStaticDocs,
  extrasGroups,
  initialLanding,
  loadDocumentation,
  loadPlayground,
  underConstructionDisclamerText,
  warmAfterPaintedGroups,
}: CreateAppRouterOptions): ReturnType<typeof createBrowserRouter> {
  const route = createApplicationRoute({
    appBuildId,
    extrasGroups,
    hasStaticDocs: !!initialLanding,
    underConstructionDisclamerText,
    warmAfterPaintedGroups,
  }, [
    createHomeRoute(initialLanding),
    {
      path: '/docs/*',
      lazy: async () => {
        if (initialLanding) {
          return {
            loader: ({ request }: LoaderFunctionArgs) => redirectDocument(request.url),
          };
        }

        const {
          createDocumentationLoader,
          DocumentationRoute,
        } = await import(
          /* webpackChunkName: "documentation-route" */ '../documentation'
        );

        return {
          Component: DocumentationRoute,
          loader: createDocumentationLoader(loadDocumentation, shouldCheckStaticDocs),
        };
      },
    },
    { path: '/playground', loader: redirectToPlayground, element: null },
    {
      path: '/playground/:specUrl',
      lazy: async () => {
        const {
          createPlaygroundLoader,
          PlaygroundSession,
        } = await import(
          /* webpackChunkName: "playground-route" */ '../playground-remote'
        );

        return {
          Component: PlaygroundSession,
          loader: createPlaygroundLoader(appBuildId, loadPlayground),
        };
      },
    },
  ]);

  // React Router skips its initial scroll when given hydration data. Preserve
  // native fragment navigation and any reading started before hydration.
  const shouldHydrateInPlace = !!initialLanding
    && (window.location.hash !== '' || !hasSavedScrollPositions());

  const options = shouldHydrateInPlace ? { hydrationData: {} } : undefined;

  return createBrowserRouter([{
    ...route,
    errorElement: createElement(RouteError),
    // The HTML stylesheet owns loading feedback until this layout can mount.
    HydrateFallback: (): null => null,
  }], options);
}
