import {
  themeModeStorageKeys,
  writeStoredThemeMode,
} from '@codegena/ui-theme/theme-mode';
import { createSlugger } from '@docusaurus/utils';
import { type Locator, type Page } from '@playwright/test';
import { parseHTML } from 'linkedom';
import { marked } from 'marked';
import { readdir } from 'node:fs/promises';

import { expect, test } from '../fixtures';

const homeUrl = '/?testingMode=true';
const welcomeHeading = 'Codegena — OpenAPI and JSON Schema to TypeScript Generator';
const featureBundle = '**/landing-features*.js';

const markdownRoot = new URL('https://codegena.dev/docs/assets/md/');
const markdownInventoryDirectory = '/docs-build/hosted/assets/md';

interface MarkdownPage {
  anchors: Set<string>;
  links: URL[];
}

function readMarkdown(content: string, source?: URL): MarkdownPage {
  const html = marked.parse(content, { async: false });
  const { document } = parseHTML(html);
  const slugger = createSlugger();

  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  const slugs = Array.from(headings, (heading) => slugger.slug(heading.textContent));
  const ids = Array.from(document.querySelectorAll('[id]'), (element) => element.id);

  // llms.txt lists absolute URLs. Articles can also link to siblings or themselves.
  const links = Array.from(document.querySelectorAll('a[href]'), (link) => (
    link.getAttribute('href') ?? ''
  ))
    .filter((href) => !!source || href.startsWith(markdownRoot.href))
    .map((href) => URL.parse(href, source))
    .filter((url): url is URL => url?.href.startsWith(markdownRoot.href) === true);

  return { anchors: new Set([...slugs, ...ids]), links };
}

function findUnreachablePages(
  pages: ReadonlyMap<string, MarkdownPage>,
  start: string,
): string[] {
  const unvisited = new Set(pages.keys());

  function visit(path: string): void {
    if (!unvisited.delete(path)) {
      return;
    }

    pages.get(path)?.links.forEach(({ pathname }) => visit(pathname));
  }

  visit(start);

  return [...unvisited];
}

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

test('keeps the hero logo in place as Landing hydrates', async ({ page }) => {
  const { promise: hydration, resolve: startHydration } = Promise.withResolvers<void>();

  await page.route(/\/main\.[a-f0-9]+\.js$/, async (route) => {
    await hydration;
    await route.continue();
  });

  const logo = page.getByRole('img', { name: 'Codegena logo', exact: true });
  const logoContainer = logo.locator('..');
  const logoTop = (): Promise<number> => logo.evaluate((element) => (
    element.getBoundingClientRect().top
  ));

  let firstTop: number;

  try {
    await page.goto(homeUrl, { waitUntil: 'commit' });
    await expect(logo).toBeVisible();
    await expect(logoContainer).toHaveCSS('position', 'absolute');
    await page.evaluate(() => document.fonts.ready);

    firstTop = await logoTop();
  }
  finally {
    startHydration();
  }

  await expect(logoContainer).toHaveCSS('position', 'relative');
  await expect.poll(async () => Math.abs(await logoTop() - firstTop)).toBeLessThan(1);
});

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

  test('publishes Landing search and sharing metadata before hydration', async ({
    page,
  }) => {
    await page.goto('/?utm_source=preview');

    const home = 'https://codegena.dev/';
    const image = 'https://codegena.dev/assets/og-image.png';
    const head = page.locator('head');

    const description = await head.locator('meta[name="description"]')
      .getAttribute('content');

    expect(description).toContain('TypeScript types from OpenAPI 3 and JSON Schema');
    await expect(page).toHaveTitle(welcomeHeading);
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute('href', home);

    const tags = await head.locator('meta').evaluateAll((elements) => (
      Object.fromEntries(elements.map((meta) => [
        meta.getAttribute('property') ?? meta.getAttribute('name'),
        meta.getAttribute('content'),
      ]))
    ));

    expect(tags).toMatchObject({
      'og:type': 'website',
      'og:site_name': 'Codegena',
      'og:url': home,
      'og:title': welcomeHeading,
      'og:description': description,
      'og:image': image,
      'og:image:type': 'image/png',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': expect.stringContaining('Codegena'),
      'twitter:card': 'summary_large_image',
      'twitter:title': welcomeHeading,
      'twitter:description': description,
      'twitter:image': image,
      'twitter:image:alt': expect.stringContaining('Codegena'),
    });

    const json = await head.locator('script[type="application/ld+json"]').innerText();
    const metadata: unknown = JSON.parse(json);

    expect(metadata).toMatchObject({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          'name': 'Codegena',
          'url': home,
          'about': { '@id': 'https://codegena.dev/#software' },
        },
        {
          '@type': 'SoftwareApplication',
          '@id': 'https://codegena.dev/#software',
          'name': 'Codegena',
          'url': home,
          description,
          image,
          'applicationCategory': 'DeveloperApplication',
        },
      ],
    });

    const { pathname } = new URL(image);
    const preview = await page.goto(pathname);

    expect(preview?.status()).toBe(200);
    expect(preview?.headers()['content-type']).toBe('image/png');
    await expect(page.locator('img')).toHaveJSProperty('naturalWidth', 1200);
    await expect(page.locator('img')).toHaveJSProperty('naturalHeight', 630);
  });

  test('serves a readable Playground guide without JavaScript', async ({ page }) => {
    const response = await page.goto('/playground?utm_source=docs');

    expect(response?.status()).toBe(200);
    expect(response?.request().redirectedFrom()).toBeNull();
    expect(response?.headers()['x-robots-tag']).toBeUndefined();
    await expect(page).toHaveTitle(/Codegena Playground/);
    await expect(page.locator('head link[rel="canonical"]'))
      .toHaveAttribute('href', 'https://codegena.dev/playground');
    await expect(page.locator('head meta[name="description"]'))
      .toHaveAttribute('content', /OpenAPI.*TypeScript/);
    await expect(page.locator('head meta[name="robots"]')).toHaveCount(0);

    const guide = page.getByRole('main');

    await expect(guide.getByRole('heading', { level: 1, name: 'Codegena Playground' }))
      .toBeVisible();
    await expect(guide).toContainText('OpenAPI');
    await expect(guide).toContainText('TypeScript');
    await expect(guide.getByRole('link', { name: '1Password Connect API' }))
      .toHaveAttribute('href', '/specifications/one-password.json');
    await expect(guide.getByRole('link', { name: 'Explore generated code' }))
      .toHaveAttribute('href', '/docs/core-features/playground/exploration-tools');
    await expect(guide.getByRole('link', { name: 'Run the Playground locally' }))
      .toHaveAttribute('href', '/docs/guide/ui-playground/work-locally');
    await expect(page.getByRole('status', { name: 'Loading Codegena' })).toBeHidden();
    await expect(page.getByText('Your connection seems slow.', { exact: false }))
      .toHaveCSS('display', 'none');

    await guide.getByRole('link', { name: 'Explore generated code' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Exploration tools' }))
      .toBeVisible();
  });

  test('excludes individual Playground sessions from indexing', async ({ page }) => {
    const url = '/playground/%2Fspecifications%2Fpet-store.json?testingMode=true';
    const session = await page.goto(url);

    expect(session?.status()).toBe(200);
    expect(session?.headers()['x-robots-tag']).toBe('noindex');
    await expect(page.locator('head link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('head meta[property="og:url"]')).toHaveCount(0);
    await expect(page.locator('head meta[name="twitter:card"]')).toHaveCount(0);
    await expect(page.locator('head script[type="application/ld+json"]')).toHaveCount(0);

    const internal = await page.goto('/playground.html');
    const internalSession = await page.goto('/playground-session.html');

    expect(internal?.status()).toBe(404);
    expect(internalSession?.status()).toBe(404);
  });

  test('advertises the agent guide and allows Playground crawls', async ({ page }) => {
    const robots = await page.goto('/robots.txt');

    expect(robots?.status()).toBe(200);
    expect(robots?.headers()['content-type']).toMatch(/^text\/plain/);

    const rules = await robots?.text();

    expect(rules).toContain('User-agent: *');
    expect(rules).toContain('Allow: /');
    expect(rules).not.toContain('Disallow: /playground');
    expect(rules).toContain('https://codegena.dev/docs/llms.txt');
    expect(rules).toContain('Sitemap: https://codegena.dev/sitemap.xml');

    const guide = await page.goto('/llms.txt');
    const redirect = await guide?.request().redirectedFrom()?.response();

    expect(redirect?.status()).toBe(308);
    expect(redirect?.headers()['location']).toBe('/docs/llms.txt');
    await expect(page).toHaveURL('/docs/llms.txt');
    expect(guide?.status()).toBe(200);
    expect(guide?.headers()['content-type']).toMatch(/^text\/plain/);
    expect(await guide?.text()).toContain('## For AI assistants and agents');

    const duplicate = await page.goto('/documentation-remote/llms.txt');

    expect(duplicate?.status()).toBe(404);
  });

  test('checks local Markdown links and fragments in llms.txt and Docs', async ({
    request,
  }) => {
    // The API client runs outside Chromium and uses Caddy's local test certificate.
    const options = { ignoreHTTPSErrors: true, maxRedirects: 0 };
    const guidePath = '/docs/llms.txt';
    const index = await request.get(guidePath, options);

    expect(index.status()).toBe(200);

    const guide = readMarkdown(await index.text());

    expect(guide.links.map(({ pathname }) => pathname))
      .toContain('/docs/assets/md/index.md');

    // The read-only build directory lists even pages no article links to.
    // Only these local paths are requested. Links are checked against the responses.
    const files = await readdir(markdownInventoryDirectory, { recursive: true });
    const articles = files.filter((file) => file.endsWith('.md'));

    const entries = await Promise.all(articles.map(async (file) => {
      const path = markdownRoot.pathname + file;
      const source = new URL(path, markdownRoot);
      const response = await request.get(path, options);
      const content = await response.text();

      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type'], path).toContain('text/markdown');
      expect(content.trim(), path).not.toBe('');
      expect(content, path).not.toContain('Open this article at its new address');

      return [path, readMarkdown(content, source)] as const;
    }));

    const pages = new Map(entries);

    pages.set(guidePath, guide);

    for (const [source, page] of pages) {
      const missing = page.links.filter(({ pathname, hash }) => {
        const target = pages.get(pathname);

        const fragment = decodeURIComponent(hash.slice(1));

        return !target || (!!fragment && !target.anchors.has(fragment));
      });

      expect.soft(missing.map(({ href }) => href), source).toEqual([]);
    }

    const orphans = findUnreachablePages(pages, guidePath);

    expect(orphans, 'Markdown pages unreachable from llms.txt').toEqual([]);
  });

  test('publishes one sitemap for Landing, Playground and Docs', async ({ page }) => {
    const sitemap = await page.goto('/sitemap.xml');

    expect(sitemap?.status()).toBe(200);
    expect(sitemap?.headers()['content-type']).toMatch(/^application\/xml/);

    const urls = await page.evaluate((xml) => {
      const parser = new DOMParser();
      const document = parser.parseFromString(xml, 'application/xml');
      const locations = document.querySelectorAll('urlset > url > loc');

      return Array.from(locations, (loc) => loc.textContent);
    }, await sitemap?.text() ?? '');

    const uniqueUrls = new Set(urls);

    expect(uniqueUrls.size).toBe(urls.length);
    expect(urls).toContain('https://codegena.dev/');
    expect(urls).toContain('https://codegena.dev/docs/');
    expect(urls).toContain('https://codegena.dev/docs/guide/get-started');
    expect(urls).toContain('https://codegena.dev/docs/blog');
    expect(urls).not.toContain('https://codegena.dev/docs/faq');
    expect(urls).toContain('https://codegena.dev/playground');
    expect(urls).not.toContainEqual(
      expect.stringMatching(/^https:\/\/codegena\.dev\/playground[/?]/),
    );

    const previous = await page.goto('/docs/sitemap.xml');
    const redirect = await previous?.request().redirectedFrom()?.response();

    expect(redirect?.status()).toBe(308);
    await expect(page).toHaveURL('/sitemap.xml');

    const duplicate = await page.goto('/documentation-remote/sitemap.xml');

    expect(duplicate?.status()).toBe(404);
  });

  test('serves Markdown for the Docs home and nested articles', async ({ page }) => {
    const home = await page.goto('/docs/assets/md/index.md');
    const index = await home?.text();

    expect(home?.status()).toBe(200);
    expect(index).toContain('# Codegena Documentation');
    expect(index).toContain('[Get started](/docs/assets/md/guide/get-started/index.md)');

    const guide = await page.goto('/docs/assets/md/guide/get-started/index.md');
    const markdown = await guide?.text();

    expect(guide?.status()).toBe(200);
    expect(guide?.headers()['content-type']).toBe('text/markdown; charset=utf-8');
    expect(markdown).toContain('# Get started');
    expect(markdown).toContain('[Why Codegena?](/docs/assets/md/overview/why/index.md)');
    expect(markdown).toContain('## Use as a library');
    expect(markdown).toContain('npx oas3ts --help');
    expect(markdown).not.toContain('<script');

    const missing = await page.goto('/docs/assets/md/missing/index.md');

    expect(missing?.status()).toBe(404);
  });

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

    const markdown = page.locator('head link[rel="alternate"][type="text/markdown"]');

    await expect(markdown).toHaveAttribute(
      'href', 'https://codegena.dev/docs/assets/md/guide/get-started/index.md',
    );

    const missing = await page.goto('/docs/not-a-published-article');

    expect(missing?.status()).toBe(404);
    await expect(markdown).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Page not found', level: 1 }))
      .toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to Docs' }))
      .toHaveAttribute('href', '/docs/');
  });

  test('permanently moves old bookmarks without JavaScript', async ({ page }) => {
    const query = '?from=old%20link&tag=a%2Bb&tag=b&flag';
    const bookmark = `/docs/overview/core-features${query}#feature-map`;
    const article = await page.goto(bookmark);
    const redirect = await article?.request().redirectedFrom()?.response();

    expect(redirect?.status()).toBe(308);
    expect(redirect?.headers()['location']).toBe(`/docs/core-features/overview${query}`);
    expect(article?.status()).toBe(200);
    await expect(page).toHaveURL(`/docs/core-features/overview${query}#feature-map`);
    await expect(page.getByRole('heading', { name: 'Feature map', level: 2 }))
      .toBeInViewport();
  });

  test('places query parameters before the mapped CLI fragment', async ({ page }) => {
    const article = await page.goto('/docs/core-features/cli/convert/?from=old');
    const redirect = await article?.request().redirectedFrom()?.response();
    const destination = '/docs/guide/cli?from=old#generate-types';

    expect(redirect?.status()).toBe(308);
    expect(redirect?.headers()['location']).toBe(destination);
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('heading', { name: 'Generate types', level: 2 }))
      .toBeInViewport();
  });

  test('redirects index files directly to canonical URLs', async ({ page }) => {
    const article = await page.goto('/docs/guide/get-started/index.html?source=link');
    const redirect = await article?.request().redirectedFrom()?.response();

    expect(redirect?.status()).toBe(308);
    await expect(page).toHaveURL('/docs/guide/get-started?source=link');

    const home = await page.goto('/index.html?source=link');
    const homeRedirect = await home?.request().redirectedFrom()?.response();

    expect(homeRedirect?.status()).toBe(308);
    await expect(page).toHaveURL('/?source=link');
    await expect(page.getByRole('heading', { level: 1, name: welcomeHeading }))
      .toBeVisible();

    const moved = await page.goto('/docs/faq/index.html?source=link#basics');
    const original = moved?.request().redirectedFrom();
    const movedRedirect = await original?.response();

    expect(original?.redirectedFrom()).toBeNull();
    expect(movedRedirect?.status()).toBe(308);
    await expect(page).toHaveURL('/docs/overview/faq?source=link#basics');

    const missing = await page.goto('/docs/not-a-published-article/index.html');

    expect(missing?.status()).toBe(404);
    expect(missing?.request().redirectedFrom()).toBeNull();

    const errorPage = await page.goto('/docs/404.html');

    expect(errorPage?.status()).toBe(404);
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

    const heading = page.getByRole('heading', { level: 1 });
    const footer = page.getByRole('contentinfo', { name: 'Site footer' });

    // Include CSS-hidden elements such as the landscape prompt.
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(heading).toBeVisible();
    await expect(heading).toHaveAccessibleName(welcomeHeading);
    await expect(heading).toContainText(welcomeHeading);
    await expect(heading.getByText('Code generation on steroids', { exact: true }))
      .toBeVisible();
    await expect(heading.getByText('you\'ve always dreamed of.', { exact: true }))
      .toBeVisible();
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

test('restores a section-only bookmark from the hosted Docs root', async ({ page }) => {
  await page.goto('/docs/?from=bookmark#generate-typescript');

  await expect(page).toHaveURL(
    '/docs/guide/get-started?from=bookmark#generate-typescript',
  );
  await expect(page.getByRole('paragraph').filter({
    hasText: 'Convert a specification to TypeScript.',
  })).toBeInViewport();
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
  await page.addInitScript(writeStoredThemeMode, {
    key: themeModeStorageKeys.landing,
    mode: 'light' as const,
  });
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

    const savedTheme = await page.evaluate((keys) => ({
      mode: localStorage.getItem(keys.shared),
      legacyDocsMode: localStorage.getItem(keys.documentation),
    }), themeModeStorageKeys);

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

test('returns to Landing from Docs with browser Back', async ({ isMobile, page }) => {
  const heading = page.getByRole('heading', { level: 1, name: welcomeHeading });

  await page.goto('/');
  await expect(heading).toBeVisible();
  await expect(page.getByRole('group', { name: 'Feature illustration' })).toBeAttached();

  const landingStart = await page.evaluate(() => performance.timeOrigin);
  const navigation = await revealLandingNavigation(page, isMobile);

  await navigation.getByRole('link', { name: 'Docs', exact: true }).click();
  await expect(page).toHaveURL('/docs/');
  await expect(page.getByRole('heading', { level: 1, name: 'Codegena Documentation' }))
    .toBeVisible();
  expect(await page.evaluate(() => performance.timeOrigin)).not.toBe(landingStart);

  await page.goBack({ waitUntil: 'commit' });
  await expect(page).toHaveURL('/');

  // A fresh document would discard the pending navigation and hide the regression.
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(landingStart);
  await expect(page.getByRole('status', { name: 'Loading documentation' })).toBeHidden();
  await expect(heading).toBeInViewport();
  await page.getByRole('button', { name: /^Theme:/ }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Light' })).toBeVisible();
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

  await page.getByRole('navigation', { name: 'Main', exact: true })
    .getByRole('link', { name: 'Codegena home', exact: true }).click();

  const landingResponse = await pendingLandingResponse;

  expect(landingResponse.ok()).toBe(true);
  await expect(page.getByRole('group', { name: 'Feature illustration' })).toBeAttached();
});

test('styles Docs text and links before the regular styles load', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(writeStoredThemeMode, {
    key: themeModeStorageKeys.shared,
    mode: 'dark' as const,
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
  const resume = Promise.withResolvers<void>();

  await page.route('**/main.*.js', async (route) => {
    await resume.promise;
    await route.continue();
  }, { times: 1 });

  try {
    await page.goto('/playground?testingMode=true', { waitUntil: 'commit' });
    await expect(page.getByRole('status', { name: 'Loading Codegena' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Codegena Playground' })).toBeHidden();
  }
  finally {
    resume.resolve();
  }

  await expect(page).toHaveURL(
    /\/playground\/%2Fspecifications%2Fone-password\.json\?testingMode=true$/i,
  );
  await expect(page.getByRole('main', { name: 'Specification playground' }))
    .toBeVisible();
  await expect(page.getByRole('heading', { name: 'Declaration Api1PasswordConnect' }))
    .toBeVisible();
});
