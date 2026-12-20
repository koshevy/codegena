import { expect, test } from '../fixtures';
import { openDocumentationNavigation } from './documentation-journey';
import { openEmbeddedPlayground } from './embedded-playground/journey';
import {
  observeLandingDiagnostics,
  scrollLandingTo,
  scrollSecondScreenTo,
  waitForLandingFeatures,
  waitForPlaygroundIllustration,
} from './landing-journey';

test('DOCS-09 — documentation applies its layout styles on direct entry', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs');
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Codegena Documentation',
    exact: true,
  })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

  await expect(navigation).toHaveCSS('padding-left', '16px');
  await expect(navigation).toHaveCSS('padding-right', '16px');
  await expect(page.getByRole('link', { name: 'Skip to main content', exact: true }))
    .not.toBeInViewport();
  expectNoDiagnostics();
});

test('DOCS-22 — the embedded roadmap follows the YAML comparison link', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs/roadmap-and-status#yaml-input');

  const roadmap = page.getByRole('figure', { name: 'Codegena roadmap' });
  const yamlInput = roadmap.getByRole('link', {
    name: 'YAML input (simple)',
    exact: true,
  });

  await expect(yamlInput).toBeInViewport();

  const timeOrigin = await page.evaluate(() => performance.timeOrigin);

  await yamlInput.click();

  await expect(page).toHaveURL('/docs/overview/comparisons#source-aware-result-for-yaml');
  await expect(page.getByRole('heading', {
    level: 3,
    name: /^Source-aware result for YAML/,
  })).toBeInViewport();
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin);

  await page.goBack();
  await expect(page).toHaveURL('/docs/roadmap-and-status#yaml-input');
  await expect(yamlInput).toBeInViewport();
  expectNoDiagnostics();
});

test('DOCS-10 — keyboard article navigation restarts at the document', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs');

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });
  const coreFeatures = footer.getByRole('link', { name: 'Core features', exact: true });

  await coreFeatures.focus();
  await coreFeatures.press('Enter');
  await expect(page.getByRole('heading', { name: 'Overview', level: 1 }))
    .toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content', exact: true }))
    .toBeFocused();
  expectNoDiagnostics();
});

test('DOCS-11 — mobile menu consumes Back before navigation @mobile-peel', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs');

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });

  await footer.getByRole('link', { name: 'Core features', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/core-features\/overview$/);

  const toggle = page.getByRole('navigation', { name: 'Main', exact: true })
    .getByRole('button', { name: 'Toggle navigation bar' });

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.goBack();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/\/docs\/core-features\/overview$/);
  await page.goBack();
  await expect(page).toHaveURL('/docs/');
  await expect(page.getByRole('heading', { name: 'Codegena Documentation', level: 1 }))
    .toBeVisible();
  expectNoDiagnostics();
});

test('DOCS-00 — the startup line stays visible during the docs download', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);
  const resume = Promise.withResolvers<void>();

  await page.route(/\/docs\/assets\/js\/main\.[\da-f]+\.js$/, async (route) => {
    await resume.promise;
    await route.continue();
  });

  const preloader = page.getByRole('status', { name: 'Loading documentation' });

  try {
    await page.goto('/docs', { waitUntil: 'commit' });
    await expect(preloader).toBeInViewport();
    await expect(page.getByRole('region', { name: 'Landing feature sections' }))
      .toHaveCount(0);
  }
  finally {
    resume.resolve();
  }

  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Codegena Documentation',
    exact: true,
  })).toBeVisible();
  await expect(preloader).toBeHidden();
  expectNoDiagnostics();
});

test('DOCS-20 — a failed download leaves the static article readable', async ({
  page,
}) => {
  const article = '/docs/core-features/overview';
  const script = /\/docs\/assets\/js\/main\.[\da-f]+\.js$/;
  const failure = page.waitForEvent('requestfailed', (request) => (
    script.test(request.url())
  ));

  await page.route(script, (route) => route.abort('failed'), { times: 1 });
  await page.goto(article);
  await failure;

  const heading = page.getByRole('heading', { name: 'Overview', level: 1 });

  await expect(heading).toBeVisible();
  await expect(page.getByRole('status', { name: 'Loading documentation' })).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-has-hydrated', 'false');

  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-has-hydrated', 'true');
  await expect(heading).toBeVisible();
  await expect(page).toHaveURL(article);
  expectNoDiagnostics();
});

test('DOCS-01 — documentation deep links reload and preserve browser history', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);
  const remoteRequests: string[] = [];

  page.on('request', (request) => {
    const requestUrl = new URL(request.url());

    remoteRequests.push(requestUrl.pathname);
  });

  await page.goto('/docs/core-features/overview');
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Overview',
    exact: true,
  })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Landing feature sections' }))
    .toHaveCount(0);
  expect(remoteRequests).toContain('/docs/assets/js/startup.docs.js');
  expect(remoteRequests).not.toContain('/documentation-remote/remoteEntry.js');

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });
  const contribute = footer.getByRole('link', { name: 'Contribute', exact: true });
  const contributeUrl = '/docs/guide/extend-and-contributing/contribute';

  const contributeHeading = page.getByRole('heading', {
    level: 1, name: 'Contribute to the Codegena', exact: true,
  });

  await expect(contribute).toHaveAttribute('href', contributeUrl);
  await contribute.click();
  await expect(page).toHaveURL(contributeUrl);
  await expect(contributeHeading).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/docs\/core-features\/overview$/);
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Overview',
    exact: true,
  })).toBeVisible();

  await page.goForward();
  await page.reload();
  await expect(page).toHaveURL(contributeUrl);
  await expect(contributeHeading).toBeVisible();
  expectNoDiagnostics();
});

test('DOCS-02 — the desktop header opens documentation @desktop-menu', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/?testingMode=true');

  const docs = page.getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Docs', exact: true });

  await expect(docs).toHaveAttribute('href', '/docs');

  const header = page.getByRole('banner', { name: 'Landing navigation' });
  const landingFrame = await header.evaluate((element) => {
    const style = getComputedStyle(element);

    return {
      background: style.backgroundColor,
      height: element.getBoundingClientRect().height,
      shadow: style.boxShadow,
    };
  });

  await docs.click();
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Codegena Documentation',
    exact: true,
  })).toBeVisible();
  await expect(page).toHaveURL(/\/docs\/?$/);

  await page.getByRole('article').getByRole('link', { name: /^Get started/ }).click();
  await expect(page).toHaveURL('/docs/guide/get-started');

  const docsHeader = page.getByRole('navigation', { name: 'Main', exact: true });
  const articleHeading = page.getByRole('heading', { name: 'Get started', level: 1 });

  await expect(articleHeading).toBeInViewport();
  await articleHeading.hover();
  await expect(docsHeader).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.mouse.wheel(0, 40);
  await expect(docsHeader).toHaveCSS('background-color', landingFrame.background);

  const documentationFrame = await docsHeader.evaluate((element) => {
    const style = getComputedStyle(element);

    return {
      background: style.backgroundColor,
      height: element.getBoundingClientRect().height,
      shadow: style.boxShadow,
    };
  });

  expect(documentationFrame).toEqual(landingFrame);
  expectNoDiagnostics();
});

test('DOCS-03 — landing footer and overlay menu open documentation', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);
  const unnecessaryRequests: string[] = [];

  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    const isProbe = request.method() === 'HEAD' && pathname.startsWith('/docs');

    if (isProbe || pathname === '/documentation-remote/remoteEntry.js') {
      unnecessaryRequests.push(`${request.method()} ${pathname}`);
    }
  });

  await page.goto('/?testingMode=true');

  const footerDocs = page.getByRole('navigation', { name: 'Footer navigation' })
    .getByRole('link', { name: 'Full documentation', exact: true });

  await waitForLandingFeatures(page);
  await footerDocs.scrollIntoViewIfNeeded();
  await expect(footerDocs).toHaveAttribute('href', '/docs/');
  expect(unnecessaryRequests).toEqual([]);
  await footerDocs.click();
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Codegena Documentation',
    exact: true,
  })).toBeVisible();
  await expect(page).toHaveURL(/\/docs\/?$/);
  expect(unnecessaryRequests).toEqual([]);

  await page.goBack();
  await waitForLandingFeatures(page);
  await expect(footerDocs).toBeInViewport();
  await scrollLandingTo(page, 800);
  await page.getByRole('button', { name: 'Open navigation menu' }).click();

  const menuDocs = page.getByRole('navigation', { name: 'Navigation drawer' })
    .getByRole('link', { name: 'Docs', exact: true });

  await expect(menuDocs).toHaveAttribute('href', '/docs');
  await menuDocs.click();
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Codegena Documentation',
    exact: true,
  })).toBeVisible();
  await expect(page).toHaveURL(/\/docs\/?$/);
  expect(unnecessaryRequests).toEqual([]);
  expectNoDiagnostics();
});

test('DOCS-04 — the embedded Playground menu opens the independent docs route', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);
  const playground = await openEmbeddedPlayground(page, 'Simplest pet store');

  await playground.getByRole('button', { name: 'Open navigation menu' }).click();

  const navigation = page.getByRole('navigation', { name: 'Navigation drawer' });

  if (isMobile) {
    await navigation.getByRole('link', { name: 'Return to landing' }).click();
    await expect(playground).toHaveCount(0);
    await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click();
  }

  const docs = navigation
    .getByRole('link', { name: 'Docs', exact: true });

  await expect(docs).toHaveAttribute('href', '/docs');
  await docs.click();
  await expect(page).toHaveURL(/\/docs\/?$/);
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Codegena Documentation',
    exact: true,
  })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Simplest pet store demo' }))
    .toHaveCount(0);
  expectNoDiagnostics();
});

test('DOCS-05 — article navigation finishes its progress indicator', async ({ page }) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.clock.install();
  await page.goto('/docs/');

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });

  await footer.getByRole('link', { name: 'Core features', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Overview', level: 1 }))
    .toBeVisible();
  await page.clock.runFor(1000);

  // Docusaurus owns this non-interactive, document-level progress container.
  await expect(page.locator('#nprogress')).toHaveCount(0);
  expectNoDiagnostics();
});

test('DOCS-06 — documentation header links and selection follow the page', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs/');

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

  await expect(navigation.getByRole('link', { name: 'Codegena home' }))
    .toHaveAttribute('href', '/');
  await expect(navigation.getByRole('link', { name: 'GitHub repository' }))
    .toBeVisible();
  await navigation.getByRole('button', { name: /^Theme:/ }).click();
  await page.getByRole('menuitemradio', { name: 'Light', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await openDocumentationNavigation(page, isMobile);

  const blog = navigation.getByRole('link', { name: 'Blog', exact: true }).first();

  await blog.click();
  await expect(page.getByRole('heading', { name: 'Blog', level: 1 })).toBeVisible();

  await openDocumentationNavigation(page, isMobile, false);

  const docs = navigation.getByRole('link', { name: 'Docs', exact: true }).first();

  await expect(docs).not.toHaveAttribute('aria-current', 'page');
  await expect(navigation.getByRole('link', { name: 'Blog', exact: true }).first())
    .toHaveAttribute('aria-current', 'page');
  expectNoDiagnostics();
});

test('DOCS-07 — documentation opens the standalone 1Password Playground', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs/?testingMode=true');

  const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

  await openDocumentationNavigation(page, isMobile);

  const playgroundLink = navigation.getByRole('link', {
    name: 'Playground',
    exact: true,
  }).first();

  await expect(playgroundLink).toHaveAttribute('href', '/playground');
  await playgroundLink.click();
  await expect(page).toHaveURL(
    /\/playground\/%2Fspecifications%2Fone-password\.json\?testingMode=true$/i,
  );
  await expect(page.getByRole('main', { name: 'Specification playground' }))
    .toBeVisible();
  await expect(page.getByRole('button', { name: 'Search in files and directories' }))
    .toBeVisible({ timeout: 90_000 });
  await expect(page.getByRole('heading', { name: 'Declaration Api1PasswordConnect' }))
    .toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Search in files and directories' }))
    .toBeVisible({ timeout: 90_000 });
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('navigation', { name: 'Navigation drawer' })
    .getByRole('link', { name: 'Return to landing' }).click();
  await expect(page).toHaveURL(/\/\?testingMode=true$/);
  await expect(page.getByRole('region', { name: 'Welcome' })).toBeVisible();
  expectNoDiagnostics();
});

test('DOCS-08 — article history preserves the landing terminal styles', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await page.getByRole('button', { name: /^Theme:/ }).click();
  await page.getByRole('menuitemradio', { name: 'Light', exact: true }).click();

  const sessionStart = await page.evaluate(() => performance.timeOrigin);

  await scrollSecondScreenTo(page, 7.96 / 17);
  await waitForPlaygroundIllustration(page);

  const greeting = page.getByRole('img', { name: 'Codegena CLI greeting' });

  await expect(greeting).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(greeting).toHaveCSS('padding', '0px');
  await page.getByRole('link', { name: 'Reveal in documentation' }).click();

  const sectionUrl = '/docs/guide/get-started#generate-typescript';
  const section = page.getByText('Convert a specification to TypeScript.');

  await expect(page).toHaveURL(sectionUrl);
  await expect(section).toBeInViewport();

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });

  await footer.getByRole('link', { name: 'Core features', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/core-features\/overview$/);
  await page.goBack();
  await expect(page).toHaveURL(sectionUrl);
  await expect(section).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/\/\?testingMode=true$/);
  await scrollSecondScreenTo(page, 7.96 / 17);
  await waitForPlaygroundIllustration(page);
  await expect(greeting).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(greeting).toHaveCSS('padding', '0px');
  await expect(greeting).toHaveCSS('border-radius', '0px');
  await page.goForward();
  await expect(page).toHaveURL(sectionUrl);
  await expect(section).toBeInViewport();
  expect(await page.evaluate(() => performance.timeOrigin)).toBeGreaterThan(sessionStart);
  expectNoDiagnostics();
});
