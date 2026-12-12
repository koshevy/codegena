import Link from '@mui/material/Link';
import type { ElementType, ReactElement } from 'react';

import { SiteFooterItemStyles } from './site-footer-item.styles';
import type { SiteFooterItemData } from './site-footer.config';

interface SiteFooterItemProps {
  docsBasePath: string;
  item: SiteFooterItemData;
  linkComponent: ElementType;
}

export function SiteFooterItem({
  docsBasePath,
  item,
  linkComponent,
}: SiteFooterItemProps): ReactElement {
  const { href, label } = item;
  const linkHref = href?.startsWith('/') ? docsBasePath + href : href;

  const renderedLink = linkHref !== undefined && (
    <Link
      component={linkComponent}
      href={linkHref}
    >
      {label}
    </Link>
  );

  const renderedLabel = renderedLink || label;

  return <SiteFooterItemStyles>{renderedLabel}</SiteFooterItemStyles>;
}
