import type { ElementType, ReactElement } from 'react';

import { footerColumnClasses, SiteFooterColumnStyles } from './site-footer-column.styles';
import { SiteFooterItem } from './site-footer-item';
import type { SiteFooterColumnData } from './site-footer.config';

interface SiteFooterColumnProps {
  column: SiteFooterColumnData;
  docsBasePath: string;
  linkComponent: ElementType;
}

export function SiteFooterColumn({
  column,
  docsBasePath,
  linkComponent,
}: SiteFooterColumnProps): ReactElement {
  const { label, links } = column;

  const renderedLinks = links.map((item) => (
    <SiteFooterItem
      docsBasePath={docsBasePath}
      item={item}
      key={item.label}
      linkComponent={linkComponent}
    />
  ));

  return (
    <SiteFooterColumnStyles aria-label={label}>
      <h2
        className={footerColumnClasses.heading}
      >
        {label}
      </h2>
      <ul>{renderedLinks}</ul>
    </SiteFooterColumnStyles>
  );
}
