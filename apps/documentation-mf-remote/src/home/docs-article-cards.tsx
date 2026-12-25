import type { PropSidebarItem } from '@docusaurus/plugin-content-docs';
import { useDocsSidebar } from '@docusaurus/plugin-content-docs/client';
import type { ReactElement } from 'react';

import { DocsHomeCard } from './docs-home-card';
import { DocsCardGridStyles } from './docs-home.styles';

type LinkItem = Extract<PropSidebarItem, { type: 'link' }>;

export interface DocsArticleCardsProps {
  /**
   * Document IDs, as the sidebar lists them.
   */
  articles: string[];
}

function collectLinks(items: PropSidebarItem[]): LinkItem[] {
  return items.flatMap((item) => {
    if (item.type === 'category') {
      return collectLinks(item.items);
    }

    return item.type === 'link' ? [item] : [];
  });
}

/**
 * Articles of the sidebar as the same cards that the docs home shows.
 */
export function DocsArticleCards({ articles }: DocsArticleCardsProps): ReactElement {
  const links = collectLinks(useDocsSidebar()?.items ?? []);
  const renderedCards = articles.map((article) => {
    const item = links.find(({ docId }) => docId === article);

    if (!item) {
      throw new Error(`The sidebar has no article "${article}".`);
    }

    return (
      <DocsHomeCard
        item={item}
        key={article}
      />
    );
  });

  return <DocsCardGridStyles>{renderedCards}</DocsCardGridStyles>;
}
