import Link from '@mui/material/Link';
import type { ElementType, ReactElement } from 'react';

import { SiteFooterItemStyles } from './site-footer-item.styles';
import type { SiteFooterLink } from './site-footer.config';

interface SiteFooterItemProps {
  docsBasePath: string;
  item: SiteFooterLink;
  linkComponent: ElementType;
}

export function SiteFooterItem({
  docsBasePath,
  item,
  linkComponent,
}: SiteFooterItemProps): ReactElement {
  const { href, label } = item;
  const linkHref = href.startsWith('/') ? docsBasePath + href : href;

  return (
    <SiteFooterItemStyles>
      <Link
        component={linkComponent}
        href={linkHref}
      >
        {label}
      </Link>
    </SiteFooterItemStyles>
  );
}
