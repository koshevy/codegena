import { type Locator, type Page } from '@playwright/test';

import { expect, test } from '../fixtures';

const homeUrl = '/?testingMode=true';
const welcomeHeading = /Code generation on steroids/;
const featureBundle = '**/landing-features*.js';

interface StartupBundleManifest {
  groups: Record<string, string[]>;
}

async function readStartupAssets(page: Page): Promise<{
  files: string[];
  resetStylesheet: string;
}> {
  const manifest: StartupBundleManifest = await page.evaluate(async () => {
    const response = await fetch('/bundle-warmup.json');

    return response.json();
  });
  const files = manifest.groups['landing-startup'] ?? [];
  const resetStylesheet = files.find((file) => (
    /^\/assets\/ui-theme\/reset\.[a-f0-9]+\.css$/.test(file)
  ));

  if (!resetStylesheet) {
    throw new Error('The startup group must include the hashed reset stylesheet.');
  }

  return { files, resetStylesheet };
}

test('keeps server rendering on reload with cached startup assets', async ({
  context,
  page,
}) => {
  const firstLoad = await page.goto(homeUrl);

  expect(await firstLoad?.text()).toContain('data-server-rendered="true"');

  const { files: startupFiles, resetStylesheet } = await readStartupAssets(page);

  await expect.poll(() => page.evaluate(async (files) => {
    const assets = await Promise.all(files.map((file) => caches.match(file)));

    return assets.every(Boolean);
  }, startupFiles)).toBe(true);

  const downloadedStartupFiles: string[] = [];

  context.on('request', (request) => {
    const { pathname } = new URL(request.url());

    if (request.serviceWorker() && startupFiles.includes(pathname)) {
      downloadedStartupFiles.push(pathname);
    }
  });

  const warmReload = await page.reload({ waitUntil: 'commit' });
  const warmHtml = await warmReload?.text();

  expect(warmReload?.fromServiceWorker()).toBe(true);
  expect(warmHtml).toContain('data-server-rendered="true"');
  expect(warmHtml).toContain('Complexity management');
  await expect(page.getByRole('status', { name: 'Loading Codegena' })).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: welcomeHeading }))
    .toBeVisible();

  const editor = page.getByRole('region', {
    name: 'Generated code editor for inline-object-composition-patterns.ts',
  });

  const examples = page.getByRole('region', { name: 'Generated TypeScript examples' });

  await expect(examples).toContainText('InlineObjectCompositionPatterns');
  await expect(editor).toBeAttached();
  await expect(editor).toContainText('InlineObjectCompositionPatterns');
  expect(downloadedStartupFiles).toEqual([]);

  await page.evaluate(async (url) => {
    const names = await caches.keys();
    const stores = await Promise.all(names.map((name) => caches.open(name)));

    await Promise.all(stores.map((cache) => cache.delete(url)));
  }, resetStylesheet);

  const reloadWithMissingStylesheet = await page.reload();

  expect(await reloadWithMissingStylesheet?.text())
    .toContain('data-server-rendered="true"');
});

async function revealLandingNavigation(page: Page, isMobile: boolean): Promise<Locator> {
  if (isMobile) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();

    return page.getByRole('navigation', { name: 'Navigation drawer' });
  }

  return page.getByRole('banner', { name: 'Landing navigation' });
}

test.describe('Server markup', () => {
  test.use({ javaScriptEnabled: false });

  test('redirects to the static Docs directory and serves articles', async ({ page }) => {
    const response = await page.goto('/docs?source=landing');
    const redirect = await response?.request().redirectedFrom()?.response();

    expect(redirect?.status()).toBe(308);
    expect(redirect?.headers()['location']).toBe('/docs/?source=landing');
    expect(response?.status()).toBe(200);

    await expect(page.getByRole('heading', { name: 'Codegena Documentation' }))
      .toBeVisible();

    const article = await page.goto('/docs/guide/get-started');

    expect(article?.status()).toBe(200);
    await expect(page.locator('script[src="/docs/assets/js/startup.docs.js"]'))
      .toHaveCount(1);
    await expect(page.locator('script:not([src]):not([type="application/ld+json"])'))
      .toHaveCount(0);

    await expect(page.getByRole('heading', { name: 'Get started', level: 1 }))
      .toBeVisible();
    await expect(page.locator('#__docusaurus')).toHaveCSS('opacity', '1');
    await expect(page.getByRole('status', { name: 'Loading documentation' }))
      .toBeHidden();
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
      'href', 'https://codegena.dev/docs/guide/get-started',
    );

    const missing = await page.goto('/docs/not-a-published-article');

    expect(missing?.status()).toBe(404);
  });

  test('Caddy reuses public pages and bypasses query requests', async ({ page }) => {
    await page.goto('/');
    await page.goto('/docs/guide/get-started');

    const landing = await page.goto('/');

    expect(landing?.headers()['cache-status']).toContain('hit');
    expect(landing?.headers()['cache-control']).toBe('no-cache');
    await expect(page.getByRole('heading', { level: 1, name: welcomeHeading }))
      .toBeVisible();

    const article = await page.goto('/docs/guide/get-started');

    expect(article?.headers()['cache-status']).toContain('hit');
    await expect(page.getByRole('heading', { name: 'Get started', level: 1 }))
      .toBeVisible();

    const uncached = await page.goto(homeUrl);

    expect(uncached?.headers()['cache-status']).toBeUndefined();
    expect(await uncached?.text()).toContain('data-server-rendered="true"');
  });

  test('shows the whole landing page without JavaScript', async ({ page }) => {
    await page.goto(homeUrl);

    const heading = page.getByRole('heading', { level: 1, name: welcomeHeading });
    const footer = page.getByRole('contentinfo', { name: 'Site footer' });

    await expect(heading).toBeVisible();
    await expect(heading.locator('..')).toHaveCSS('opacity', '1');
    await expect(footer.getByRole('link', { name: 'Full documentation', exact: true }))
      .toHaveAttribute('href', '/docs/');

    const features = page.getByRole('region', { name: 'Landing feature sections' });

    await expect(features.getByRole('heading', { level: 2 })).toHaveText([
      /Most detailed\s*JSON Schema support/,
      /One CLI for\s*humans and AI/,
      /Files organised\s*by domain/,
      /Graph index by\s*our own design/,
      /Work in\s*your IDE/,
      /Try the playground\s*right here/,
    ]);
    await expect(features.getByText('inline-object-composition-patterns.ts'))
      .toBeVisible();

    const storyBounds = await features.evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      bottom: element.getBoundingClientRect().bottom,
      firstStageWidth: element.firstElementChild?.firstElementChild
        ?.getBoundingClientRect().width,
      lastChapterBottom: element.lastElementChild?.getBoundingClientRect().bottom,
    }));

    expect(storyBounds.firstStageWidth).toBe(storyBounds.width);
    expect(storyBounds.lastChapterBottom).toBeCloseTo(storyBounds.bottom, 0);

    const petStore = features.getByRole('link', { name: 'Simplest pet store' });

    await expect(petStore).toBeVisible();
    await expect(petStore).toHaveAttribute(
      'href',
      '/playground/%2Fspecifications%2Fpet-store.json?testingMode=true',
    );
    await expect(page.getByRole('heading', { name: 'Complexity management' }))
      .toBeVisible();
    await expect(footer).toBeVisible();
  });
});

test('enables the mobile navigation button after hydration', {
  tag: '@mobile-peel',
}, async ({ page }) => {
  const bootstrapRequested = Promise.withResolvers<void>();
  const releaseBootstrap = Promise.withResolvers<void>();

  await page.route('**/landing-bootstrap.*.js', async (route) => {
    bootstrapRequested.resolve();
    await releaseBootstrap.promise;
    await route.continue();
  });

  const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
  const overlay = page.getByRole('region', { name: 'Navigation overlay' });

  try {
    await page.goto(homeUrl, { waitUntil: 'commit' });
    await bootstrapRequested.promise;
    await expect(menuButton).toBeVisible();
    await expect(menuButton).toBeDisabled();
  }
  finally {
    releaseBootstrap.resolve();
  }

  await menuButton.click();
  await overlay.getByRole('link', { name: 'Personal data privacy', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Personal data privacy', level: 1 }))
    .toBeVisible();
});

test('hydrates the landing heading and opens static Docs', async ({
  isMobile,
  page,
}) => {
  const scriptRequested = Promise.withResolvers<void>();
  const releaseScript = Promise.withResolvers<void>();
  const featuresRequested = Promise.withResolvers<void>();
  const releaseFeatures = Promise.withResolvers<void>();
  const errors: string[] = [];

  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem('codegena:landing:theme', 'light'));
  await page.route(/\/main\.[a-f0-9]+\.js$/, async (route) => {
    scriptRequested.resolve();
    await releaseScript.promise;
    await route.continue();
  });
  await page.route(featureBundle, async (route) => {
    featuresRequested.resolve();
    await releaseFeatures.promise;
    await route.continue();
  });

  try {
    await page.goto(homeUrl, { waitUntil: 'commit' });
    await scriptRequested.promise;

    const heading = page.getByRole('heading', { level: 1, name: welcomeHeading });
    const serverHeading = await heading.evaluateHandle((element) => element);
    const ideology = page.getByRole('heading', { name: 'Complexity management' });
    const serverIdeology = await ideology.evaluateHandle((element) => element);
    const features = page.getByRole('region', { name: 'Landing feature sections' });
    const serverStoryHeight = await features.evaluate((element) => (
      element.getBoundingClientRect().height
    ));

    await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
    releaseScript.resolve();

    await expect(page.getByRole('button', { name: 'Theme: Light' })).toBeVisible();
    expect(await serverHeading.evaluate((element) => element.isConnected)).toBe(true);

    await featuresRequested.promise;
    await expect(page.getByRole('heading', { name: /Try the playground/ }))
      .toBeVisible();
    await expect(page.getByRole('contentinfo', { name: 'Site footer' })).toBeVisible();
    expect(await serverIdeology.evaluate((element) => element.isConnected)).toBe(true);
    releaseFeatures.resolve();

    const illustration = page.getByRole('group', { name: 'Feature illustration' });

    await expect(illustration).toBeAttached();

    const liveStoryHeight = await features.evaluate((element) => (
      element.getBoundingClientRect().height
    ));

    expect(liveStoryHeight).toBe(serverStoryHeight);

    const navigation = await revealLandingNavigation(page, isMobile);

    await navigation.getByRole('link', { name: 'Docs', exact: true }).click();

    const articleHeading = page.getByRole('heading', {
      level: 1,
      name: 'Codegena Documentation',
    });

    await expect(articleHeading).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(articleHeading).toBeVisible();

    const docsHeader = page.getByRole('navigation', { name: 'Main', exact: true });

    await docsHeader.getByRole('button', { name: 'Theme: Light' }).click();
    await page.getByRole('menuitemradio', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    const savedTheme = await page.evaluate(() => ({
      mode: localStorage.getItem('codegena:theme'),
      legacyDocsMode: localStorage.getItem('theme-codegena-documentation'),
    }));

    expect(savedTheme).toEqual({ mode: 'dark', legacyDocsMode: null });
    await docsHeader.getByRole('link', { name: 'Codegena home' }).click();
    await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
    expect(errors).toEqual([]);
  }
  finally {
    releaseScript.resolve();
    releaseFeatures.resolve();
  }
});

test('keeps the server-rendered page when the feature bundle fails', async ({
  isMobile,
  page,
}) => {
  await page.route(featureBundle, (route) => route.fulfill({ status: 503 }), {
    times: 1,
  });

  const failure = page.waitForResponse(featureBundle);

  await page.goto(homeUrl);

  const response = await failure;

  expect(response.status()).toBe(503);

  await expect(page.getByRole('progressbar', { name: 'Loading landing content' }))
    .toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: welcomeHeading }))
    .toBeVisible();
  await expect(page.getByRole('link', { name: 'Simplest pet store' })).toBeVisible();

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });
  const navigation = await revealLandingNavigation(page, isMobile);

  await expect(footer.getByRole('link', { name: 'Full documentation', exact: true }))
    .toBeVisible();
  await navigation.getByRole('link', { name: 'Docs', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Codegena Documentation' }))
    .toBeVisible();

  const pendingLandingResponse = page.waitForResponse((candidate) => {
    const url = new URL(candidate.url());

    return candidate.request().isNavigationRequest() && url.pathname === '/';
  });

  await footer.getByRole('link', { name: 'Codegena home' }).click();

  const landingResponse = await pendingLandingResponse;

  expect(landingResponse.ok()).toBe(true);
  await expect(page.getByRole('group', { name: 'Feature illustration' })).toBeAttached();
});

test('styles Docs text and links before the regular styles load', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    localStorage.setItem('codegena:theme', 'dark');
  });
  await page.route(/\/docs\/assets\/(?:css\/|js\/(?!startup\.))/, (route) => (
    route.abort()
  ));

  await page.goto('/docs/guide/get-started');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-has-hydrated', 'false');

  const documentation = page.locator('.CodegenaDocumentation');
  const article = documentation.getByRole('article');

  const sidebarLink = documentation.getByRole('navigation', {
    name: 'Docs sidebar',
    includeHidden: true,
  }).getByRole('link', { name: 'Why?', exact: true, includeHidden: true });

  await expect(documentation).toHaveCSS('background-color', 'rgb(18, 21, 26)');
  await expect(documentation).toHaveCSS('background-image', /^radial-gradient\(/);
  await expect(sidebarLink).toHaveCSS('color', 'rgb(238, 241, 244)');
  await expect(sidebarLink).toHaveCSS('font-family', /Golos Text/);
  await expect(article.locator('p').first()).toHaveCSS('color', 'rgb(238, 241, 244)');
  await expect(article.locator('p').first()).toHaveCSS('font-family', /Roboto/);
  await expect(article.getByRole('link', { name: 'Why Codegena?', exact: true }).first())
    .toHaveCSS('color', 'rgb(130, 201, 201)');
  await expect(article.getByRole('heading', { level: 1, name: 'Get started' }))
    .toBeVisible();

  const fontDisplays = await page.evaluate(async () => {
    await document.fonts.ready;

    return [...document.fonts]
      .filter((font) => font.status === 'loaded')
      .map((font) => font.display);
  });

  expect(fontDisplays).toEqual(['block', 'block']);
});

test('shows the Docs loading bar until the styled article is ready', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });

  const releaseScripts = Promise.withResolvers<void>();

  await page.route(/\/docs\/assets\/js\/(?!startup\.)/, async (route) => {
    await releaseScripts.promise;
    await route.continue();
  });

  const bar = page.getByRole('status', { name: 'Loading documentation' });
  const content = page.locator('#__docusaurus');

  try {
    const startupResponse = page.waitForResponse('/docs/assets/js/startup.docs.js');

    await page.goto('/docs/guide/get-started', { waitUntil: 'commit' });

    const startup = await startupResponse;

    expect(startup.status()).toBe(200);
    expect(startup.headers()['cache-control']).toBe('no-cache');
    await expect(bar).toBeVisible();
    await expect(bar).toHaveCSS('position', 'fixed');
    await expect(content).toHaveCSS('opacity', '0');
  }
  finally {
    releaseScripts.resolve();
  }

  await expect(content).toHaveCSS('transition-property', 'opacity');
  await expect(content).toHaveCSS('opacity', '1');
  await expect(bar).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Get started' }))
    .toBeVisible();
});

test('shows the static article after a lazy Docs chunk fails', async ({ page }) => {
  const lazyScript = /\/docs\/assets\/js\/(?!main\.|runtime~main\.|startup\.)[^/]+\.js$/;

  await page.route(lazyScript, (route) => route.abort(), { times: 1 });

  const failedScript = page.waitForEvent('requestfailed', (request) => (
    lazyScript.test(request.url())
  ));

  await page.goto('/docs/core-features/json-schema/literals');
  await failedScript;

  await expect(page.getByRole('heading', { name: 'Literals', level: 1 })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Loading documentation' })).toBeHidden();
});

test('opens the federated Playground from a direct request', async ({ page }) => {
  await page.goto('/playground?testingMode=true');
  await expect(page).toHaveURL(
    /\/playground\/%2Fspecifications%2Fone-password\.json\?testingMode=true$/i,
  );
  await expect(page.getByRole('main', { name: 'Specification playground' }))
    .toBeVisible();
  await expect(page.getByRole('heading', { name: 'Declaration Api1PasswordConnect' }))
    .toBeVisible();
});
