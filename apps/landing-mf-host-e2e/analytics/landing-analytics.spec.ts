import { type BrowserContext, expect, type Page, test } from '@playwright/test';

import { gaMeasurementId, sentryDsn } from './analytics-dry-run';

const googleTagUrl = `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`;
const sentryUrl = new URL(sentryDsn);

interface AnalyticsRequests {
  googleTagLoads: number;
  sentryEnvelopes: string[];
}

async function interceptExternalRequests(
  context: BrowserContext,
  baseURL: string | undefined,
): Promise<AnalyticsRequests> {
  if (!baseURL) {
    throw new Error('The analytics dry run requires a Landing URL.');
  }

  const landingUrl = new URL(baseURL);

  const analyticsRequests: AnalyticsRequests = {
    googleTagLoads: 0,
    sentryEnvelopes: [],
  };

  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (url.origin === landingUrl.origin) {
      await route.continue();

      return;
    }

    if (url.href === googleTagUrl) {
      analyticsRequests.googleTagLoads += 1;
      await route.fulfill({ body: '', contentType: 'application/javascript' });

      return;
    }

    if (url.origin === sentryUrl.origin && url.pathname.endsWith('/envelope/')) {
      if (request.method() === 'POST') {
        analyticsRequests.sentryEnvelopes.push(request.postData() ?? '');
      }

      await route.fulfill({
        headers: { 'access-control-allow-origin': landingUrl.origin },
        json: {},
      });

      return;
    }

    await route.abort();
  });

  return analyticsRequests;
}

async function readSectionViews(page: Page): Promise<unknown[]> {
  return page.evaluate(() => {
    const browser: Window & { dataLayer?: ArrayLike<unknown>[] } = window;

    return (browser.dataLayer ?? [])
      .filter((entry) => entry[0] === 'event' && entry[1] === 'section_view')
      .map((entry) => entry[2]);
  });
}

async function reportBrowserError(page: Page, message: string): Promise<void> {
  const browserErrorEvent = page.waitForEvent('pageerror');

  await page.evaluate((text) => window.reportError(new Error(text)), message);

  const browserError = await browserErrorEvent;

  expect(browserError.message).toBe(message);
}

async function expectSentryErrorEnvelope(
  page: Page,
  sentryEnvelopes: readonly string[],
  message: string,
): Promise<void> {
  const exceptionValue = `"value":${JSON.stringify(message)}`;

  await expect.poll(async () => {
    const hasErrorEnvelope = sentryEnvelopes.some((envelope) => (
      envelope.includes('"type":"event"') && envelope.includes(exceptionValue)
    ));

    if (!hasErrorEnvelope) {
      await reportBrowserError(page, message);
    }

    return hasErrorEnvelope;
  }, { message: `Sentry captured the error "${message}"` }).toBe(true);
}

async function expectAnalyticsInactive(
  page: Page,
  requests: AnalyticsRequests,
): Promise<void> {
  expect(await readSectionViews(page)).toEqual([]);
  expect(requests.googleTagLoads).toBe(0);
  expect(requests.sentryEnvelopes).toHaveLength(0);
}

test('CONSENT-05 keeps analytics off before a choice and after declining', async ({
  baseURL,
  context,
  page,
}) => {
  const requests = await interceptExternalRequests(context, baseURL);

  await page.goto('/');

  const notice = page.getByRole('region', { name: 'Cookies and privacy' });

  await expect(notice).toBeVisible();
  await reportBrowserError(page, 'Landing error before a consent choice');
  await expectAnalyticsInactive(page, requests);

  await notice.getByRole('button', { name: 'Disable analytics', exact: true }).click();
  await expect(notice).toBeHidden();
  await reportBrowserError(page, 'Landing error after declining analytics');
  await expectAnalyticsInactive(page, requests);

  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(notice).toBeHidden();
  await reportBrowserError(page, 'Landing error after reloading with saved decline');

  await expectAnalyticsInactive(page, requests);
});

test('CONSENT-06 sends analytics after first approval and after reload', async ({
  baseURL,
  context,
  page,
}) => {
  const requests = await interceptExternalRequests(context, baseURL);

  await page.goto('/');

  const notice = page.getByRole('region', { name: 'Cookies and privacy' });

  await notice.getByRole('button', { name: 'Accept all', exact: true }).click();
  await expect(notice).toBeHidden();

  await expect.poll(() => requests.googleTagLoads).toBe(1);
  await expect.poll(() => readSectionViews(page)).toEqual([
    { 'section_name': 'overview', 'page_path': '/' },
  ]);
  await expectSentryErrorEnvelope(
    page,
    requests.sentryEnvelopes,
    'Landing error after first analytics approval',
  );

  await page.reload();
  await expect(notice).toBeHidden();
  await expect.poll(() => requests.googleTagLoads).toBe(2);
  await expect.poll(() => readSectionViews(page)).toEqual([
    { 'section_name': 'overview', 'page_path': '/' },
  ]);
  await expectSentryErrorEnvelope(
    page,
    requests.sentryEnvelopes,
    'Landing error after reloading with saved approval',
  );
});
