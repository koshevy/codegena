import { CodegenaWordmark, SiteFooter } from '@codegena/ui-unified/branding';
import Link from '@docusaurus/core/lib/client/exports/Link';
import MuiLink from '@mui/material/Link';
import type { ReactElement } from 'react';

import { useHostLink } from '../navigation';

export default function Footer(): ReactElement {
  const handleHomeClick = useHostLink('/');

  const renderedBrand = (
    <MuiLink
      aria-label="Codegena home"
      href="/"
      onClick={handleHomeClick}
    >
      <CodegenaWordmark />
    </MuiLink>
  );

  return (
    <SiteFooter
      brand={renderedBrand}
      docsBasePath=""
      linkComponent={Link}
    />
  );
}
