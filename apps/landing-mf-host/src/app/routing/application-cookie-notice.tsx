import { UnderConstruction } from '@codegena/ui-unified/under-construction';
import { WeUseCookies } from '@codegena/ui-unified/we-use-cookies';
import type { ReactElement } from 'react';

import { privacyPolicyHref, repositoryHref } from '../menu';

interface ApplicationCookieNoticeProps {
  underConstructionDisclamerText: string | undefined;
}

export function ApplicationCookieNotice({
  underConstructionDisclamerText,
}: ApplicationCookieNoticeProps): ReactElement {
  const renderedCookieNotice = (
    <WeUseCookies
      privacyPolicyHref={privacyPolicyHref}
      repoLink={repositoryHref}
    />
  );
  const renderedConstructionNotice = underConstructionDisclamerText && (
    <UnderConstruction
      disclamerText={underConstructionDisclamerText}
    >
      {renderedCookieNotice}
    </UnderConstruction>
  );

  return renderedConstructionNotice || renderedCookieNotice;
}
