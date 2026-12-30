import { getCookieConsent } from '../use-consent';

async function stopErrorReporting(
  client: { close: () => PromiseLike<boolean> },
): Promise<void> {
  try {
    await client.close();
  }
  catch (error) {
    console.error('Could not stop error reporting.', error);
  }
}

async function initializeErrorReporting(
  dsn: string,
  abortSignal: AbortSignal,
): Promise<void> {
  const { init } = await import('@sentry/browser');

  if (abortSignal.aborted || getCookieConsent() !== 'acceptAll') {
    return;
  }

  const errorReportingClient = init({
    dsn,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
  });

  if (errorReportingClient) {
    abortSignal.addEventListener('abort', () => {
      void stopErrorReporting(errorReportingClient);
    }, { once: true });
  }
}

export async function startErrorReporting(
  dsn: string,
  abortSignal: AbortSignal,
): Promise<void> {
  try {
    await initializeErrorReporting(dsn, abortSignal);
  }
  catch (error) {
    if (!abortSignal.aborted) {
      console.error('Could not start error reporting.', error);
    }
  }
}
