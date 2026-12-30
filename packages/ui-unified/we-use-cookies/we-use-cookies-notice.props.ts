import type { CookieConsent } from '@codegena/ui-analytics/use-consent';

export interface WeUseCookiesNoticeProps {
  consent: CookieConsent | null;
  onChoice: (choice: CookieConsent) => void;
  privacyPolicyHref: string;
  repoLink: string;
  /**
   * Destination for visitors who leave without saving a choice.
   */
  rickNRollLink?: string;
}
