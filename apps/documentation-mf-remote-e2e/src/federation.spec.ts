import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect, type Page } from '@playwright/test';

const markdownLink = 'head link[rel="alternate"][type="text/markdown"]';

function readBreadcrumbTrails(page: Page): Promise<unknown[]> {
  return page.locator('head script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.flatMap(({ textContent: source }) => (
      source?.includes('"BreadcrumbList"') ? [JSON.parse(source) as unknown] : []
    )));
}

async function expectOverviewMetadata(page: Page): Promise<void> {
  await expect(page).toHaveTitle('Overview | Codegena');
  await expect(page.locator(markdownLink)).toHaveAttribute(
    'href', 'https://codegena.org/assets/md/core-features/overview/index.md',
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content', /^Codegena has unique features in several areas/,
  );

  const canonical = page.locator('link[rel="canonical"]');

  await expect(canonical).toHaveAttribute(
    'href', /^https:\/\/codegena\.org\/core-features\/overview\/?$/,
  );

  await expect.poll(() => readBreadcrumbTrails(page)).toEqual([{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Docs',
        'item': 'https://codegena.org/',
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': 'Overview',
        'item': await canonical.getAttribute('href'),
      },
    ],
  }]);
}

const modes = [
  { name: 'standalone', home: '/' },
  { name: 'embedded', home: 'http://127.0.0.1:8114/' },
];

for (const { name, home } of modes) {
  test(`updates article metadata during ${name} documentation navigation`, async ({
    page,
  }) => {
    await page.goto(home);
    await expect(page.getByRole('heading', {
      name: 'Codegena Documentation',
      level: 1,
    })).toBeVisible();
    await expect(page).toHaveTitle('Codegena documentation | Codegena');
    await expect(page.locator(markdownLink)).toHaveAttribute(
      'href', 'https://codegena.org/assets/md/index.md',
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href', 'https://codegena.org/',
    );
    await expect.poll(() => readBreadcrumbTrails(page)).toEqual([]);

    const overviewUrl = new URL('/core-features/overview', page.url());

    await page.getByRole('article').getByRole('link', { name: /^Overview/ }).click();
    await expect(page.getByRole('heading', {
      name: 'Overview',
      level: 1,
    })).toBeVisible();
    await expect(page).toHaveURL(overviewUrl.href);
    await expectOverviewMetadata(page);

    await page.reload();
    await expect(page.getByRole('heading', {
      name: 'Overview',
      level: 1,
    })).toBeVisible();
    await expectOverviewMetadata(page);
  });
}

test.describe('First Docs visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('offers the local privacy policy and remembers consent on reload', async ({
    page,
  }) => {
    await page.goto('/guide/get-started');

    const notice = page.getByRole('region', { name: 'Cookies and privacy' });

    await expect(notice).toBeVisible();
    await expect(notice.getByRole('link', { name: 'Privacy policy' }))
      .toHaveAttribute('href', '/quality/personal-data-privacy');
    await notice.getByRole('button', { name: 'Disable analytics' }).click();
    await expect(notice).toBeHidden();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-has-hydrated', 'true');
    await expect(notice).toBeHidden();
  });
});
