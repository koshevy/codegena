import { init } from '@sentry/browser';
import { act, render, renderHook, waitFor } from '@testing-library/react';

import { useGetCookieConsent } from '../use-consent';
import { AnalyticsProvider } from './analytics-provider';
import type { AnalyticsConfig } from './analytics-provider.props';

jest.mock('@sentry/browser', () => ({ init: jest.fn() }));

const consentKey = 'codegena:cookie-consent';

const analyticsConfig = {
  errorReportingDsn: 'https://public@sentry.example/1',
  sectionTrackingId: 'G-LANDINGTEST',
} satisfies AnalyticsConfig;

const googleTagSelector = 'script[src*="/gtag/js?id=G-LANDINGTEST"]';

afterEach(() => {
  localStorage.removeItem(consentKey);
  jest.clearAllMocks();
});

it('starts section tracking and error reporting with saved approval', async () => {
  localStorage.setItem(consentKey, 'acceptAll');

  render(<AnalyticsProvider config={analyticsConfig} />);

  await waitFor(() => expect(init).toHaveBeenCalledWith(expect.objectContaining({
    dsn: analyticsConfig.errorReportingDsn,
  })));
  expect(document.querySelector(googleTagSelector)).not.toBeNull();
});

it('starts only the provider still mounted when the visitor first approves', async () => {
  const { result } = renderHook(() => useGetCookieConsent());
  const firstProvider = render(<AnalyticsProvider config={analyticsConfig} />);

  render(<AnalyticsProvider config={analyticsConfig} />);

  expect(init).not.toHaveBeenCalled();
  expect(document.querySelector(googleTagSelector)).toBeNull();

  firstProvider.unmount();
  await act(async () => {
    result.current.saveCookieConsent('acceptAll');
  });

  expect(init).toHaveBeenCalledTimes(1);
  expect(document.querySelectorAll(googleTagSelector)).toHaveLength(1);
});
