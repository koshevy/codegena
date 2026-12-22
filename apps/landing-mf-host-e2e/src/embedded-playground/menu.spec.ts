import { themeModeStorageKey, writeStoredThemeMode } from '@codegena/ui-theme/theme-mode';

import { expect, test } from '../../fixtures';
import { observeLandingDiagnostics } from '../landing-journey';
import { onePasswordExample, openEmbeddedPlayground } from './journey';

test('02.06 — embedded navigation selects examples and returns to the shared theme',
  async ({ isMobile, page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);
    const overlay = await openEmbeddedPlayground(page);

    await expect(overlay.getByRole('button', { name: 'Back to landing' }))
      .toHaveCount(0);
    await expect(overlay.getByRole('navigation', { name: 'Example specifications' }))
      .toHaveCount(0);

    const headerTheme = overlay.getByRole('button', { name: 'Appearance preferences' });

    if (isMobile) {
      await expect(headerTheme).toHaveCount(0);
    }
    else {
      await headerTheme.click();
      await page.getByRole('menuitemradio', { name: 'Light', exact: true }).click();
    }

    const opener = overlay.getByRole('button', { name: 'Open navigation menu' });
    const openerBounds = await opener.boundingBox();

    await opener.click();

    const navigation = page.getByRole('navigation', { name: 'Navigation drawer' });
    const examples = page.getByRole('group', { name: 'Examples', exact: true });
    const closeMenu = page.getByRole('button', { name: 'Close navigation menu' });
    const navigationId = await navigation.getAttribute('id');

    await expect(closeMenu).toHaveAttribute('aria-controls', navigationId ?? '');
    await expect.poll(() => closeMenu.boundingBox()).toEqual(openerBounds);
    await expect(page.getByRole('region', { name: 'Navigation overlay' })
      .getByRole('img', { name: 'Codegena wordmark' })).toBeVisible();
    await expect(page.locator(`[id="${navigationId}"]`)).toHaveCount(1);

    const navigationLabels = [
      'Return to landing',
      'Docs',
      'Roadmap and status',
      'Comparisons',
      'Blog',
      'About',
      'Contacts',
      'GitHub',
      'Get started',
    ];

    await expect(navigation.getByRole('link'))
      .toHaveText(isMobile ? ['Return to landing'] : navigationLabels);
    await expect(navigation.getByRole('link', { name: 'Comparisons', exact: true })
      .and(navigation.locator('[href="/docs/overview/comparisons"]')))
      .toHaveCount(isMobile ? 0 : 1);
    await expect(page.getByRole('heading', { name: 'Theme', exact: true }))
      .toHaveCount(0);

    const drawerLightTheme = page.getByRole('group', { name: 'Theme', exact: true })
      .getByRole('button', { name: 'Light', exact: true });

    if (isMobile) {
      await drawerLightTheme.click();
      await expect(drawerLightTheme).toHaveAttribute('aria-pressed', 'true');
    }

    await expect(examples).toBeVisible();
    await expect(examples.getByRole('button', { name: onePasswordExample }))
      .toBeDisabled();
    await expect(examples.getByRole('button', { name: onePasswordExample }))
      .toHaveAttribute('aria-pressed', 'true');

    const contact = page.getByRole('group', { name: 'Navigation contact' });

    await expect(contact.getByRole('link', { name: 'GitHub', exact: true }))
      .toBeVisible();
    await expect(contact.getByRole('link', { name: 'koshevy@gmail.com', exact: true }))
      .toBeVisible({ visible: !isMobile });
    await examples.getByRole('button', { name: 'Simplest pet store' }).click();

    const petstore = page.getByRole('dialog', { name: 'Simplest pet store demo' });

    const petstoreOpener = petstore.getByRole('button', { name: 'Open navigation menu' });

    await expect(petstoreOpener).toBeVisible({ timeout: 90_000 });

    if (!isMobile) {
      await petstore.getByRole('button', { name: 'Appearance preferences' }).click();
      await expect(page.getByRole('menuitemradio', { name: 'Light', exact: true }))
        .toHaveAttribute('aria-checked', 'true');
      await page.keyboard.press('Escape');
    }

    await petstoreOpener.click();

    if (isMobile) {
      await expect(drawerLightTheme).toHaveAttribute('aria-pressed', 'true');
    }

    await page.keyboard.press('Escape');
    await expect(petstoreOpener).toBeFocused();
    await petstoreOpener.click();
    await navigation.getByRole('link', { name: 'Return to landing' }).click();
    await expect(petstore).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByRole('button', { name: 'Theme: Light' })).toBeVisible();
    expectNoDiagnostics();
  });

const appearanceCases = [
  { mode: 'dark', label: 'Dark' },
  { mode: 'light', label: 'Light' },
] as const;

appearanceCases.forEach(({
  label: themeLabel,
  mode,
}) => {
  test(`02.06 — ${mode} appearance stays consistent during conversion`, async ({
    context,
    isMobile,
    page,
  }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);
    const download = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();

    await page.addInitScript(writeStoredThemeMode, { key: themeModeStorageKey, mode });
    await context.route('**/services/specification-converter*.js', async (route) => {
      download.resolve();
      await resume.promise;
      await route.continue();
    }, { times: 1 });

    const opening = openEmbeddedPlayground(page, 'Simplest pet store');
    let themeColor: string;

    try {
      await download.promise;

      const placeholder = page.getByRole('status', {
        name: 'Specification is converting',
      });

      themeColor = await page.locator('body').evaluate((body) => (
        getComputedStyle(body).color
      ));

      await expect(placeholder).toBeVisible();

      const secondaryColor = await page.getByRole('navigation', {
        includeHidden: true,
        name: 'Main navigation',
      }).getByRole('link', {
        includeHidden: true,
        name: 'Docs',
        exact: true,
      }).evaluate((link) => getComputedStyle(link).color);

      await expect(placeholder).toHaveCSS('color', secondaryColor);
    }
    finally {
      resume.resolve();
      await opening;
    }

    const overlay = await opening;

    await expect(page.locator('body')).toHaveCSS('color', themeColor);
    await expect(overlay.getByRole('group', { name: 'Playground toolbar' }))
      .toHaveCSS('color', themeColor);
    if (isMobile) {
      await overlay.getByRole('button', { name: 'Open navigation menu' }).click();
      await expect(page.getByRole('group', { name: 'Theme', exact: true })
        .getByRole('button', { name: themeLabel, exact: true }))
        .toHaveAttribute('aria-pressed', 'true');
    }
    else {
      await overlay.getByRole('button', { name: 'Appearance preferences' }).click();
      await expect(page.getByRole('menuitemradio', {
        name: themeLabel,
        exact: true,
      })).toHaveAttribute('aria-checked', 'true');
    }
    expectNoDiagnostics();
  });
});
