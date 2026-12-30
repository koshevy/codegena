import { useEffect, useState } from 'react';

import {
  type CookieConsent,
  isCookieConsent,
} from './cookie-consent';
import { useOnConsentOnce } from './use-on-consent-once';

export type ObtainedAnswer = {
  obtainedAnswerPromise: Promise<CookieConsent>;
  obtainedAnswerPromiseResolve: (value: CookieConsent) => void;
};

const defaultStorageKey = 'codegena:cookie-consent';
const obtainedAnswerMap = new Map<string, ObtainedAnswer>();

function getObtainedAnswerPromise(
  storageKey = defaultStorageKey,
): ObtainedAnswer {
  if (!obtainedAnswerMap.has(storageKey)) {
    const {
      promise: obtainedAnswerPromise,
      resolve: obtainedAnswerPromiseResolve,
    } = Promise.withResolvers<CookieConsent>();

    obtainedAnswerMap.set(
      storageKey,
      {
        obtainedAnswerPromise,
        obtainedAnswerPromiseResolve,
      },
    );
  }

  const cachedResult = obtainedAnswerMap.get(storageKey);

  if (!cachedResult) {
    throw new Error('Unknown error!');
  }

  return cachedResult;
}

export function getCookieConsent(
  storageKey = defaultStorageKey,
): CookieConsent | null {
  const savedValue = globalThis
    .window
    ?.localStorage
    .getItem(storageKey);

  return isCookieConsent(savedValue)
    ? savedValue
    : null;
}

export function useGetCookieConsent(
  storageKey = defaultStorageKey,
): {
  consent: CookieConsent | null;
  saveCookieConsent: (choice: CookieConsent) => void;
} {
  const [consent, setConsent] = useState(() => (
    getCookieConsent(storageKey)
  ));

  const {
    obtainedAnswerPromise,
    obtainedAnswerPromiseResolve,
  } = getObtainedAnswerPromise(storageKey);

  useEffect(() => {
    if (consent) {
      return;
    }

    let isUnmounted = false;

    // eslint-disable-next-line unicorn/prefer-await
    obtainedAnswerPromise.then((actualisedConsent) => {
      if (!isUnmounted) {
        setConsent(actualisedConsent);
      }
    });

    return () => {
      isUnmounted = true;
    };
  });

  useOnConsentOnce(storageKey, consent, obtainedAnswerPromiseResolve);

  const saveCookieConsent = (choice: CookieConsent): void => {
    window.localStorage.setItem(storageKey, choice);
    obtainedAnswerPromiseResolve(choice);
  };

  return {
    consent,
    saveCookieConsent,
  };
}

export async function waitForAcceptAll(
  abortController: AbortController,
  storageKey = defaultStorageKey,
): Promise<void> {
  const {
    promise,
    reject,
  } = Promise.withResolvers<void>();

  const { obtainedAnswerPromise } = getObtainedAnswerPromise(storageKey);

  if (getCookieConsent(storageKey) === 'acceptAll') {
    return;
  }

  const { signal } = abortController;
  const signalListener = (): void => {
    signal.removeEventListener('abort', signalListener);
    reject();
  };

  signal.addEventListener('abort', signalListener);

  const obtainedAnswer = await Promise.race([
    obtainedAnswerPromise,
    promise,
  ]);

  if (obtainedAnswer === 'acceptAll') {
    signal.removeEventListener('abort', signalListener);

    return;
  }

  return promise;
}
