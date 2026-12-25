import corePackage from '@codegena/oas3-core/package.json';
import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

['light', 'dark'].forEach((mode) => {
  test(`shows footer navigation and branding in ${mode} mode`, async ({ page }) => {
    await page.goto(getStoryUrl(`codegena-unified-ui-branding-site-footer--${mode}`));

    const footer = page.getByRole('contentinfo', { name: 'Site footer' });

    await expect(footer.getByRole('img', { name: 'Codegena wordmark' })).toBeVisible();
    await expect(footer.getByRole('link', { name: 'Full documentation', exact: true }))
      .toBeVisible();
    await expect(footer.getByRole('link', {
      name: 'Security',
      exact: true,
    })).toBeVisible();
    await expect(footer.getByRole('paragraph'))
      .toHaveText(`Core version: ${corePackage.version}`);
  });
});

test('uses links supplied by the footer consumer', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-unified-ui-branding-site-footer--linked-brand'));

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });

  await expect(footer.getByRole('link', { name: 'Docs', exact: true }))
    .toHaveAttribute('href', '/docs');
  await expect(footer.getByRole('link', { name: 'Current page', exact: true }))
    .toHaveAttribute('href', '');
  await expect(footer.getByRole('link', { name: 'Privacy', exact: true }))
    .toHaveAttribute('href', '/privacy');
});
