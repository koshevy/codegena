import Link from '@docusaurus/core/lib/client/exports/Link';
import type OriginalLink from '@docusaurus/theme-classic/lib/theme/PaginatorNavLink';
import { clsx } from 'clsx';
import type { ReactElement } from 'react';

import { PaginatorNavLinkStyles } from './paginator-nav-link.styles';

export function PaginatorNavLink({
  accessibleLabel,
  category,
  isNext,
  permalink,
  title,
}: Parameters<typeof OriginalLink>[0] & {
  accessibleLabel?: string;
  category?: string;
}): ReactElement {
  const renderedCategoryLabel = !!category && (
    <div
      className="pagination-nav__sublabel"
    >
      {category}
    </div>
  );

  return (
    <PaginatorNavLinkStyles
      aria-label={accessibleLabel}
      className={clsx('pagination-nav__link', {
        'pagination-nav__link--next': isNext,
        'pagination-nav__link--prev': !isNext,
      })}
      component={Link}
      to={permalink}
      variant="outlined"
    >
      {renderedCategoryLabel}
      <span
        className="pagination-nav__label"
      >
        {title}
      </span>
    </PaginatorNavLinkStyles>
  );
}
