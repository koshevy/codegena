import { createElement, type ReactElement } from 'react';
import type { RouteObject } from 'react-router-dom';

function loadLandingPage(): Promise<typeof import('../landing-page')> {
  return import(
    /* webpackChunkName: "landing-shell" */ '../landing-page'
  );
}

export async function loadHydratableLanding(root: HTMLElement): Promise<ReactElement> {
  const { LandingPageRoute, readLandingPreview } = await loadLandingPage();

  const preview = await readLandingPreview(root);

  return createElement(LandingPageRoute, { preview });
}

/**
 * Reuse the server preview on the first render, or load the home page on demand.
 */
export function createHomeRoute(element?: ReactElement): RouteObject {
  const lazy = element
    ? undefined
    : async () => {
      const { LandingPageRoute } = await loadLandingPage();

      return { Component: LandingPageRoute };
    };

  return {
    id: 'landing-home',
    path: '/',
    element,
    lazy,
  };
}
