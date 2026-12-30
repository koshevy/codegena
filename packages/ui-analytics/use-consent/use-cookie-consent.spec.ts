import { faker } from '@faker-js/faker';
import { act, renderHook } from '@testing-library/react';

import { useGetCookieConsent, waitForAcceptAll } from './use-cookie-consent';

async function isPromisePending(value: Promise<unknown>): Promise<boolean> {
  return await Promise.race([value, 'pending']) === 'pending';
}

describe('waitForAcceptAll', () => {
  let storageKey: string;

  beforeEach(() => {
    storageKey = faker.string.uuid();
  });

  it('resolves when Accept all is already saved', async () => {
    localStorage.setItem(storageKey, 'acceptAll');

    await expect(waitForAcceptAll(new AbortController(), storageKey))
      .resolves.toBeUndefined();
  });

  it('waits for Accept all with no choice or with analytics disabled', async () => {
    const toBeAbortedAfterTest = new AbortController();

    const withoutChoice = waitForAcceptAll(
      toBeAbortedAfterTest,
      storageKey,
    );

    await expect(isPromisePending(withoutChoice)).resolves.toBeTruthy();

    localStorage.setItem(storageKey, 'disableAnalytics');

    const afterDecline = waitForAcceptAll(
      toBeAbortedAfterTest,
      storageKey,
    );

    await expect(isPromisePending(afterDecline)).resolves.toBeTruthy();

    const { result } = renderHook(() => useGetCookieConsent(storageKey));

    await act(async () => result.current.saveCookieConsent('acceptAll'));
    await expect(withoutChoice).resolves.toBeUndefined();
    await expect(afterDecline).resolves.toBeUndefined();

    toBeAbortedAfterTest.abort();
  });

  it('rejects when aborted while waiting for consent', async () => {
    const controller = new AbortController();
    const waiting = waitForAcceptAll(controller, storageKey);

    controller.abort();

    await expect(waiting).rejects.toBeUndefined();
  });
});
