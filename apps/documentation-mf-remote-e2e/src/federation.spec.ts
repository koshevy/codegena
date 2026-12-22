import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect, type Page } from '@playwright/test';

const markdownLink = 'head link[rel="alternate"][type="text/markdown"]';

async function expectOverviewMetadata(page: Page): Promise<void> {
  await expect(page).toHaveTitle('Overview | Codegena');
  await expect(page.locator(markdownLink)).toHaveAttribute(
    'href', 'https://codegena.org/assets/md/core-features/overview/index.md',
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content', /^Codegena has unique features in several areas/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href', /^https:\/\/codegena\.org\/core-features\/overview\/?$/,
  );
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

    const overviewUrl = new URL('/core-features/overview', page.url());
    const footer = page.getByRole('contentinfo', { name: 'Site footer' });

    await footer.getByRole('link', { name: 'Core features', exact: true }).click();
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
