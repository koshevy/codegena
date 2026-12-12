import { useLocation } from '@docusaurus/core/lib/client/exports/router';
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

/** Keeps section bookmarks from when Get started occupied the docs root. */
export function LegacyGetStartedRedirect(): ReactElement | null {
  const isBrowser = useIsBrowser();
  const { hash } = useLocation();
  const shouldRedirect = isBrowser && getStartedAnchors.has(hash);

  if (!shouldRedirect) {
    return null;
  }

  return <LegacyArticleRedirect destination="/guide/get-started" />;
}
