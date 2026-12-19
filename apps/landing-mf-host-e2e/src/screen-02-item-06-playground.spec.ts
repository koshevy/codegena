import type { Page } from '@playwright/test';

import { expect, test } from '../fixtures';
import { getExampleButton } from './embedded-playground';
import {
  observeLandingDiagnostics,
  scrollSecondScreenTo,
} from './landing-journey';

const githubExample = {
  label: 'Edge case for GitHub (5000+ declarations)',
  query: 'PublicEvent',
  result: /^PublicEvent\b/,
  specUrl: '/specifications/github.json',
  title: 'GitHub v3 REST API',
};

const examples = [
  {
    label: 'Simplest pet store',
    query: 'Pet',
    result: /^Pet\b/,
    specUrl: '/specifications/pet-store.json',
    title: 'Swagger Petstore',
  },
  {
    label: '1Password small API set (67 declarations)',
    query: 'ApiRequest',
    result: /^ApiRequest\b/,
    specUrl: '/specifications/one-password.json',
    title: '1Password Connect',
  },
  githubExample,
] as const;

function testExampleJourney(
  { label, query, result, specUrl, title }: typeof examples[number],
  prepareReturn?: (page: Page) => Promise<void>,
): void {
  test(`02.06 — opens ${title} in the federated Playground`, async ({ page }) => {
    test.setTimeout(120_000);

    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.goto('/?testingMode=true');
    await scrollSecondScreenTo(page, 15.5 / 17);

    const landingUrl = page.url();
    const landingScrollY = await page.evaluate(() => window.scrollY);
    const button = getExampleButton(page, label);

    const converted = page.waitForResponse((candidate) => {
      const url = new URL(candidate.url());

      return url.pathname === '/api/specification'
        && candidate.request().method() === 'GET'
        && candidate.status() === 200;
    }, { timeout: 90_000 });

    const started = page.waitForResponse((candidate) => {
      const url = new URL(candidate.url());

      return url.pathname === '/api/specification'
        && candidate.request().method() === 'POST';
    });

    await button.click();

    const overlay = page.getByRole('dialog', { name: `${label} demo` });

    await expect(overlay).toBeVisible();

    const [
      startResponse,
      response,
    ] = await Promise.all([
      started,
      converted,
      expect(overlay.getByRole('button', {
        name: 'Search in files and directories',
      })).toBeVisible({ timeout: 90_000 }),
    ]);

    const playgroundUrl = new URL(
      `/playground/${encodeURIComponent(specUrl)}`,
      landingUrl,
    );

    const originalUrl = new URL(landingUrl);

    playgroundUrl.search = originalUrl.search;

    await expect(page).toHaveURL(playgroundUrl.href);

    const request = startResponse.request();
    const conversionInput: unknown = request.postDataJSON();
    const expectedSpec = new URL(specUrl, landingUrl);

    expect(conversionInput).toMatchObject({
      specUrl: expectedSpec.href,
    });
    expect(response.fromServiceWorker()).toBe(true);

    await overlay.getByRole('button', {
      name: 'Search in files and directories',
    }).click();

    const search = page.getByRole('combobox');

    await expect(search).toBeFocused();
    // The generated files can be ready before the search worker finishes indexing.
    await expect(page.getByRole('option').first()).toBeVisible({ timeout: 30_000 });
    await search.fill(query);
    await expect(page.getByRole('option', {
      name: result,
    })).toBeVisible();
    await search.press('Escape');
    await expect(overlay).toBeVisible();

    await overlay.getByRole('button', { name: 'Open navigation menu' }).click();
    await prepareReturn?.(page);
    await page.getByRole('link', { name: 'Return to landing', exact: true }).click();
    await expect(page).toHaveURL(landingUrl);
    await expect(overlay).toHaveCount(0);
    await expect(button).toBeInViewport({ timeout: 5_000 });
    expect(await page.evaluate(() => window.scrollY)).toBe(landingScrollY);
    expectNoDiagnostics();
  });
}

examples.forEach((example) => testExampleJourney(example));

test.describe('GitHub return under 8× CPU throttling', { tag: '@desktop-menu' }, () => {
  testExampleJourney(githubExample, async (page) => {
    const session = await page.context().newCDPSession(page);

    await session.send('Emulation.setCPUThrottlingRate', { rate: 8 });
  });
});

test('02.06 — the Playground wordmark restores the landing position', {
  tag: '@desktop-menu',
}, async ({
  page,
}) => {
  await page.goto('/?testingMode=true');
  await scrollSecondScreenTo(page, 15.5 / 17);

  const url = page.url();
  const scrollY = await page.evaluate(() => window.scrollY);
  const { label } = examples[0];
  const button = getExampleButton(page, label);
  const overlay = page.getByRole('dialog', { name: label + ' demo' });
  const home = overlay.getByRole('link', { name: 'Codegena home' });

  await button.click();
  await expect(home).toHaveAttribute('href', '/?testingMode=true');
  await home.click();

  await expect(page).toHaveURL(url);
  await expect(overlay).toHaveCount(0);
  await expect(button).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollY);
});
