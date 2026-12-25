import Head from '@docusaurus/core/lib/client/exports/Head';
import useBaseUrl from '@docusaurus/core/lib/client/exports/useBaseUrl';
import useRouteContext from '@docusaurus/core/lib/client/exports/useRouteContext';
import { useActiveDocContext } from '@docusaurus/plugin-content-docs/client';
import { useLocalPathname } from '@docusaurus/theme-common/internal';
import type { ReactElement } from 'react';

/**
 * The Markdown build mirrors each published article's directory under assets/md.
 */
export function DocumentationMarkdownLink(): ReactElement | null {
  const { plugin } = useRouteContext();
  const { activeDoc } = useActiveDocContext(undefined);
  const pathname = useLocalPathname().replace(/\/$/, '');
  const href = useBaseUrl(`/assets/md${pathname}/index.md`, { absolute: true });

  // The Docs layout also renders unknown paths, which have no Markdown file.
  const hasMarkdown = activeDoc || plugin.name === 'docusaurus-plugin-content-blog';

  if (!hasMarkdown) {
    return null;
  }

  return (
    <Head>
      <link
        href={href}
        rel="alternate"
        type="text/markdown"
      />
    </Head>
  );
}
