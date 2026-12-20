import { setPreloadingStateOff } from '@codegena/ui-theme';
import { CodegenaWordmark, SiteFooter } from '@codegena/ui-unified/branding';
import Link from '@docusaurus/core/lib/client/exports/Link';
import MuiLink from '@mui/material/Link';
import { type ReactElement, useLayoutEffect } from 'react';

import { useHostLink } from './use-host-link';

export function DocumentationFooter(): ReactElement {
  const handleHomeClick = useHostLink('/');

  useLayoutEffect(setPreloadingStateOff, []);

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
