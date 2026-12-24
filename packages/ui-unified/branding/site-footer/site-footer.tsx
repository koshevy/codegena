import type { ReactElement } from 'react';

import { SiteFooterColumn } from './site-footer-column';
import { corePackageVersion, siteFooterColumns } from './site-footer.config';
import type { SiteFooterProps } from './site-footer.props';
import { footerClasses, FooterStyles } from './site-footer.styles';
import { CodegenaWordmark } from '../wordmark';

export function SiteFooter({
  brand,
  docsBasePath = '/docs',
  linkComponent = 'a',
  navigation,
  policies,
  trailing,
}: SiteFooterProps): ReactElement {
  const renderedBrand = brand ?? <CodegenaWordmark />;

  const hasCustomLinks = navigation !== undefined || policies !== undefined;
  const basePath = hasCustomLinks ? '' : docsBasePath.replace(/\/+$/, '');

  const columns = hasCustomLinks
    ? [
        { label: 'Navigation', links: navigation ?? [] },
        { label: 'Policies', links: policies ?? [] },
      ].filter(({ links }) => links.length > 0)
    : siteFooterColumns;

  const renderedColumns = columns.map((column) => (
    <SiteFooterColumn
      column={column}
      docsBasePath={basePath}
      key={column.label}
      linkComponent={linkComponent}
    />
  ));

  return (
    <FooterStyles
      aria-label="Site footer"
      linkColumnCount={columns.length}
      component="footer"
    >
      <nav
        aria-label="Footer navigation"
        className={footerClasses.navigation}
      >
        <div className={footerClasses.brand}>
          {renderedBrand}
          <p>
            Core version:{' '}
            <span data-core-package-version>{corePackageVersion}</span>
          </p>
        </div>
        {renderedColumns}
        {trailing}
      </nav>
    </FooterStyles>
  );
}
