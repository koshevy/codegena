import { faker } from '@faker-js/faker';
import { renderHook } from '@testing-library/react';

import type { CookieConsent } from './cookie-consent';
import { useOnConsentOnce } from './use-on-consent-once';

it('reports only the first valid storage change for the consent key', () => {
  const storageKey = faker.string.uuid();
  const choices: CookieConsent[] = [];

  renderHook(() => useOnConsentOnce(storageKey, null, (choice) => {
    choices.push(choice);
  }));

  window.dispatchEvent(new StorageEvent('storage', {
    key: faker.string.uuid(),
    newValue: 'acceptAll',
    storageArea: localStorage,
  }));
  window.dispatchEvent(new StorageEvent('storage', {
    key: storageKey,
    newValue: null,
    storageArea: localStorage,
  }));
  window.dispatchEvent(new StorageEvent('storage', {
    key: storageKey,
    newValue: 'disableAnalytics',
    storageArea: localStorage,
  }));
  window.dispatchEvent(new StorageEvent('storage', {
    key: storageKey,
    newValue: 'acceptAll',
    storageArea: localStorage,
  }));

  expect(choices).toEqual(['disableAnalytics']);
});
