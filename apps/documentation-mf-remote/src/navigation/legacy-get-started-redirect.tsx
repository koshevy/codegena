import { useLocation } from '@docusaurus/core/lib/client/exports/router';
import useBaseUrl from '@docusaurus/core/lib/client/exports/useBaseUrl';
import useIsBrowser from '@docusaurus/core/lib/client/exports/useIsBrowser';
import type { ReactElement } from 'react';

import LegacyArticleRedirect from './legacy-article-redirect';

const getStartedAnchors = new Set([
  '#a-themed-callout',
  '#generate-typescript',
  '#install',
  '#interactive-tabs',
  '#react-components-in-mdx',
]);

/**
 * The server never sees the fragment on old Get started bookmarks at the Docs root.
 */
export function LegacyGetStartedRedirect(): ReactElement | null {
  const isBrowser = useIsBrowser();
  const { hash } = useLocation();
  const destination = useBaseUrl('/guide/get-started');
  const shouldRedirect = isBrowser && getStartedAnchors.has(hash);

  if (!shouldRedirect) {
    return null;
  }

  return <LegacyArticleRedirect destination={destination} />;
}
