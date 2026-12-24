import { corePackageVersion, repositoryHref } from '@codegena/ui-unified/branding';
import Link from '@docusaurus/core/lib/client/exports/Link';
import Typography from '@mui/material/Typography';
import { type ReactElement, useId } from 'react';

import artwork from './documentation-article-footer.module.css';
import { DocumentationArticleFooterStyles } from './documentation-article-footer.styles';

const feedbackLinks = [
  { href: '/guide/extend-and-contributing/contribute', label: 'Contribute' },
  { href: `${repositoryHref}/issues/new`, label: 'Report a docs issue' },
  { href: '/contacts', label: 'Get support' },
] as const;

export function DocumentationArticleFooter(): ReactElement {
  const headingId = useId();

  const renderedLinks = feedbackLinks.map(({ href, label }) => (
    <Link
      href={href}
      key={href}
    >
      {label}
    </Link>
  ));

  return (
    <DocumentationArticleFooterStyles
      aria-labelledby={headingId}
      className={artwork['contours']}
      component="aside"
    >
      <Typography
        component="h2"
        id={headingId}
      >
        Help to improve this page
      </Typography>
      <Typography component="p">Report errors or suggest updates.</Typography>
      <nav
        aria-label="Documentation feedback"
      >
        {renderedLinks}
      </nav>
      <Typography
        component="p"
        variant="caption"
      >
        Core version:{' '}
        <span data-core-package-version>{corePackageVersion}</span>
      </Typography>
    </DocumentationArticleFooterStyles>
  );
}
