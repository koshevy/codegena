import { translate } from '@docusaurus/core/lib/client/exports/Translate';
import type { PropNavigationLink, PropSidebar } from '@docusaurus/plugin-content-docs';
import {
  findSidebarCategory,
  useDoc,
  useDocsSidebar,
} from '@docusaurus/plugin-content-docs/client';
import type { ReactElement } from 'react';

import PaginatorNavLink from './paginator-nav-link';

function renderPageLink(
  items: PropSidebar,
  page: PropNavigationLink | undefined,
  isNext = false,
): ReactElement | null {
  if (!page) {
    return null;
  }

  const category = findSidebarCategory(items, (entry) => (
    entry.items.some((item) => item.type === 'link' && item.href === page.permalink)
  ));

  const direction = isNext ? 'Next' : 'Previous';
  const title = category ? `${category.label} ${page.title}` : page.title;

  return (
    <PaginatorNavLink
      {...page}
      accessibleLabel={`${direction}: ${title}`}
      category={category?.label}
      isNext={isNext}
    />
  );
}

export default function DocItemPaginator(): ReactElement {
  const { metadata: { previous, next } } = useDoc();
  const items = useDocsSidebar()?.items ?? [];
  const renderedPrevious = renderPageLink(items, previous);
  const renderedNext = renderPageLink(items, next, true);

  return (
    <nav
      aria-label={translate({
        id: 'theme.docs.paginator.navAriaLabel',
        message: 'Docs pages',
        description: 'The ARIA label for the docs pagination',
      })}
      className="docusaurus-mt-lg pagination-nav documentation-pagination"
    >
      {renderedPrevious}
      {renderedNext}
    </nav>
  );
}
