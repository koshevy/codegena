import { useGetCookieConsent } from '@codegena/ui-analytics/use-consent';
import type { ReactElement } from 'react';

import { WeUseCookiesNotice } from './we-use-cookies-notice';
import type { WeUseCookiesProps } from './we-use-cookies.props';

/**
 * Presents a browser storage notice until the visitor records a choice.
 */
export function WeUseCookies(props: WeUseCookiesProps): ReactElement {
  const {
    consent,
    saveCookieConsent,
  } = useGetCookieConsent();

  return (
    <WeUseCookiesNotice
      {...props}
      consent={consent}
      onChoice={saveCookieConsent}
    />
  );
}
