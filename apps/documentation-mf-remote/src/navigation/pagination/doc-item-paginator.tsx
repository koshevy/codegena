import type { PropNavigationLink, PropSidebar } from '@docusaurus/plugin-content-docs';
import {
  findSidebarCategory,
  useDoc,
  useDocsSidebar,
} from '@docusaurus/plugin-content-docs/client';
import DocPaginator from '@docusaurus/theme-classic/lib/theme/DocPaginator';
import type { ReactElement } from 'react';

function preparePageLink(
  items: PropSidebar,
  page: PropNavigationLink,
  direction: 'Next' | 'Previous',
): PropNavigationLink & { accessibleLabel: string; category?: string } {
  const category = findSidebarCategory(items, (entry) => (
    entry.items.some((item) => item.type === 'link' && item.href === page.permalink)
  ));

  const title = category ? `${category.label} ${page.title}` : page.title;

  return {
    ...page,
    accessibleLabel: `${direction}: ${title}`,
    ...(category && { category: category.label }),
  };
}

export function DocItemPaginator(): ReactElement {
  const { metadata: { previous, next } } = useDoc();
  const items = useDocsSidebar()?.items ?? [];

  const navigation = {
    ...(previous && { previous: preparePageLink(items, previous, 'Previous') }),
    ...(next && { next: preparePageLink(items, next, 'Next') }),
  };

  return (
    <DocPaginator
      className="docusaurus-mt-lg documentation-pagination"
      {...navigation}
    />
  );
}
