import { setPreloadingStateOff } from '@codegena/ui-theme';
import {
  CodegenaWordmark,
  privacyPolicyPath,
  repositoryHref,
  SiteFooter,
} from '@codegena/ui-unified/branding';
import { WeUseCookies } from '@codegena/ui-unified/we-use-cookies';
import Link from '@docusaurus/core/lib/client/exports/Link';
import useBaseUrl from '@docusaurus/core/lib/client/exports/useBaseUrl';
import MuiLink from '@mui/material/Link';
import { type ReactElement, useContext, useLayoutEffect } from 'react';

import { DocumentationFooterCookieNoticeSlot } from './documentation-footer.styles';
import { DocumentationHostContext } from './documentation-host-context';
import { useHostLink } from './use-host-link';

export function DocumentationFooter(): ReactElement {
  const { navigation } = useContext(DocumentationHostContext);
  const privacyPolicyHref = useBaseUrl(privacyPolicyPath);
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

  // Embedded Docs already has the Landing layout's notice.
  const renderedCookieNotice = !navigation && (
    <DocumentationFooterCookieNoticeSlot>
      <WeUseCookies
        privacyPolicyHref={privacyPolicyHref}
        repoLink={repositoryHref}
      />
    </DocumentationFooterCookieNoticeSlot>
  );

  return (
    <>
      <SiteFooter
        brand={renderedBrand}
        docsBasePath=""
        linkComponent={Link}
      />
      {renderedCookieNotice}
    </>
  );
}
