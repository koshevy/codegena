import { setPreloadingStateOff } from '@codegena/ui-theme';
import { privacyPolicyPath, repositoryHref } from '@codegena/ui-unified/branding';
import { WeUseCookies } from '@codegena/ui-unified/we-use-cookies';
import useBaseUrl from '@docusaurus/core/lib/client/exports/useBaseUrl';
import { type ReactElement, useContext, useLayoutEffect } from 'react';

import { DocumentationFooterCookieNoticeSlot } from './documentation-footer.styles';
import { DocumentationHostContext } from './documentation-host-context';

export function DocumentationFooter(): ReactElement | null {
  const { navigation } = useContext(DocumentationHostContext);
  const privacyPolicyHref = useBaseUrl(privacyPolicyPath);

  useLayoutEffect(setPreloadingStateOff, []);

  // Embedded Docs already has the Landing layout's notice.
  if (navigation) {
    return null;
  }

  return (
    <DocumentationFooterCookieNoticeSlot>
      <WeUseCookies
        privacyPolicyHref={privacyPolicyHref}
        repoLink={repositoryHref}
      />
    </DocumentationFooterCookieNoticeSlot>
  );
}
