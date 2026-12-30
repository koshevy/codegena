import { useEffect } from 'react';

import {
  type CookieConsent,
  isCookieConsent,
} from './cookie-consent';

export function useOnConsentOnce(
  storageKey: string,
  consent: CookieConsent | null,
  onConsent: (choice: CookieConsent) => void,
): void {
  useEffect(() => {
    if (consent !== null) {
      return;
    }

    const handleStorage = ({ key, newValue, storageArea }: StorageEvent): void => {
      if (
        key !== storageKey
        || storageArea !== window.localStorage
        || !isCookieConsent(newValue)
      ) {
        return;
      }

      window.removeEventListener('storage', handleStorage);
      onConsent(newValue);
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [consent, storageKey, onConsent]);
}
