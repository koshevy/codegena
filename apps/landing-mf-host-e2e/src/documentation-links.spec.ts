import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../fixtures';
import {
  measureSidebarExpansionOverlap,
  openDocumentationNavigation,
} from './documentation-journey';
import { observeLandingDiagnostics, scrollLandingTo } from './landing-journey';

async function readSettledColor(
  target: Locator,
  property: 'background-color' | 'color',
): Promise<string> {
  return target.evaluate(async (element, key) => {
    const transitions = element.getAnimations().filter((animation) => (
      animation instanceof CSSTransition && animation.transitionProperty === key
    ));

    await Promise.allSettled(transitions.map((transition) => transition.finished));

    return getComputedStyle(element).getPropertyValue(key);
  }, property);
}

async function openContents(
  page: Page,
  isMobile: boolean,
): Promise<void> {
  if (isMobile) {
    await page.getByRole('button', { name: 'On this page' }).click();
  }
}

test('DOCS-21 — serves the LLM documentation index at the root', async ({
  request,
}) => {
  const response = await request.get('/llms.txt');
  const guide = await response.text();

  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toMatch(/^text\/plain/);
  expect(guide).toContain('# Codegena');

  const base = 'https://codegena.dev/docs/assets/md/';
  const api = `${base}guide/typescript-library/learn-the-api/index.md`;

  expect(guide).toContain(`(${base}guide/get-started/index.md)`);
  expect(guide).toContain(`(${base}guide/plugins/ajv-validators/index.md)`);
  expect(guide).toContain(`(${base}roadmap-and-status/index.md)`);
  expect(guide).toContain(`[@codegena/oas3-core](${api}#use-ultimateparser-directly)`);
  expect(guide).toContain(`[@codegena/oas3-typescript](${api}#generate-and-write-files)`);
  expect(guide).not.toContain('raw.githubusercontent.com');
  expect(guide).not.toContain('github.com/koshevy/codegena/tree/');
});

test('DOCS-12 — contents links stay on the article and reveal its section', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/docs/guide/get-started');
  await expect(page.getByRole('heading', { name: 'Get started', exact: true }))
    .toBeVisible();

  await openContents(page, isMobile);

  const contentsLink = page.getByRole('link', {
    name: 'Use as a library',
    exact: true,
  });

  await expect(contentsLink).toHaveCSS('font-size', isMobile ? '15px' : '13.125px');

  const heading = page.getByRole('heading', { name: 'Use as a library', level: 2 });

  await contentsLink.click();
  await expect(page).toHaveURL('/docs/guide/get-started#use-as-a-library');
  await expect(heading).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL('/docs/guide/get-started');
  await page.goForward();
  await expect(page).toHaveURL('/docs/guide/get-started#use-as-a-library');
  await expect(heading).toBeInViewport();
  await page.reload();
  await expect(heading).toBeInViewport();
  expectNoDiagnostics();
});

test('DOCS-15 — docs navigation preserves order and reading styles @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.setViewportSize({ width: 1800, height: 950 });
    await page.goto('/docs/guide/get-started');

    const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

    await expect(navigation.getByRole('link').filter({
      hasText: /^(Docs|Roadmap and status|Blog|Playground|About|Contacts)$/,
    })).toHaveText([
      'Docs',
      'Roadmap and status',
      'Blog',
      'About',
      'Contacts',
      'Playground',
    ]);

    const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });
    const sections = sidebar.getByRole('list').first().locator(':scope > li');

    const header = navigation.locator('.navbar__inner');
    const sidebarColumn = page.locator('.theme-doc-sidebar-container');
    const docsColumns = page.locator('.main-wrapper');
    const toc = page.locator('.theme-doc-toc-desktop .table-of-contents');

    await expect(header).toHaveCSS('max-width', '1376px');
    await expect(docsColumns).toHaveCSS('max-width', '1376px');

    const columnsOffset = await docsColumns.evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();

      return (left + right - document.documentElement.clientWidth) / 2;
    });

    expect(columnsOffset).toBeCloseTo(0);

    const [headerBounds, columnsBounds] = await Promise.all([
      header.boundingBox(),
      docsColumns.boundingBox(),
    ]);

    expect(headerBounds?.x).toBe(columnsBounds?.x);
    expect(headerBounds?.width).toBe(columnsBounds?.width);
    await expect(sidebarColumn).toHaveCSS('border-right-width', '0px');
    await expect(toc).toHaveCSS('border-left-width', '0px');
    await expect(sidebar).toHaveCSS('padding-right', '16px');
    await expect(sections.locator(':scope > div > .menu__link')).toHaveText([
      'Overview',
      'Guide',
      'Core features',
      'Quality',
      'Project info',
    ]);

    const home = sidebar.getByRole('link', { name: 'Home', exact: true });

    await expect(sidebar.getByRole('link').first()).toHaveText('Home');
    await expect(home).toHaveAttribute('href', '/docs/');

    const overviewLink = sidebar.getByRole('link', { name: 'Why?', exact: true });
    const currentLink = sidebar.getByRole('link', { name: 'Get started', exact: true });

    await expect(overviewLink).toHaveCSS('font-size', '13.125px');
    await expect(overviewLink).toHaveCSS('line-height', '16.4062px');
    await expect(overviewLink).toHaveCSS('font-weight', '400');
    await expect(currentLink).toHaveCSS('font-weight', '600');

    const guide = sections.filter({ has: page.getByText('Guide', { exact: true }) });
    const guideEntries = guide.getByRole('list').first().locator(':scope > li');

    await expect(guideEntries.locator(':scope > a, :scope > div > a')).toHaveText([
      'Get started',
      'CLI',
      'UI Playground',
      'TypeScript library',
      'Extend and contribute',
      'Plugins',
      'Tools',
    ]);
    await guide.getByRole('button', { name: 'Extend and contribute', exact: true })
      .click();
    await expect(guideEntries.filter({ hasText: 'Extend and contribute' })
      .getByRole('link')).toHaveText(['Create own plugin', 'Contribute to the Codegena']);
    await expect(guide.getByRole('button', { name: /sidebar category 'CLI'/ }))
      .toHaveCount(0);
    await expect(guide.getByRole('link', { name: 'Output modes', exact: true }))
      .toHaveCount(0);
    await guide.getByRole('button', { name: 'Plugins', exact: true }).click();
    await expect(sidebar.getByRole('link', { name: 'Hono proxy, Under consideration' }))
      .toHaveAttribute('href', '/docs/guide/plugins/hono-proxy');

    const nextPage = page.getByRole('navigation', { name: 'Docs pages' })
      .getByRole('link', { name: 'Next: Guide CLI', exact: true });
    const title = nextPage.locator('.pagination-nav__label');
    const articleText = page.getByRole('article').getByRole('paragraph').first();
    const bodyColor = await articleText.evaluate((element) => (
      getComputedStyle(element).color
    ));

    await expect(articleText).toHaveCSS('font-size', '16px');
    await expect(articleText).toHaveCSS('line-height', '25.6px');
    await expect(articleText).toHaveCSS('font-weight', '400');
    await expect(title).toHaveCSS('font-weight', '400');
    await expect(title).toHaveCSS('color', bodyColor);
    await nextPage.click();
    await expect(page).toHaveURL('/docs/guide/cli');
    await page.getByRole('navigation', { name: 'Docs pages' })
      .getByRole('link', { name: 'Previous: Guide Get started', exact: true }).click();
    await expect(page).toHaveURL('/docs/guide/get-started');
    await home.click();
    await expect(page.getByRole('heading', {
      name: 'Codegena Documentation', level: 1,
    })).toBeVisible();
    expectNoDiagnostics();
  });

const documentationPages = [
  { name: 'Roadmap and status', path: '/docs/roadmap-and-status' },
  { name: 'About', path: '/docs/about' },
  { name: 'Contacts', path: '/docs/contacts' },
] as const;

test('DOCS-17 — the desktop sidebar scrolls independently without jumping @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.setViewportSize({ width: 1440, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/docs/');

    const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });
    const plugins = sidebar.getByRole('button', { name: 'Plugins', exact: true });
    const zod = sidebar.getByRole('link', { name: 'Zod, Probably never' });

    await plugins.click();
    await plugins.hover();
    await page.mouse.wheel(0, 460);
    await expect.poll(() => sidebar.evaluate(({ scrollTop }) => scrollTop))
      .toBeGreaterThan(0);
    await expect(zod).toBeInViewport();

    const scrollBefore = await sidebar.evaluate(({ scrollTop }) => scrollTop);
    const pageScrollBefore = await page.evaluate(() => window.scrollY);

    expect(pageScrollBefore).toBe(0);
    await zod.click();
    await expect(page).toHaveURL('/docs/guide/plugins/zod');
    await expect(page.getByRole('heading', { level: 1, name: 'Zod', exact: true }))
      .toBeVisible();
    await expect(zod).toHaveAttribute('aria-current', 'page');
    await expect(zod).toBeInViewport();
    await expect.poll(() => sidebar.evaluate(({ scrollTop }) => scrollTop))
      .toBe(scrollBefore);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScrollBefore);

    await page.goto('/docs/core-features/output/output-modes');

    const heading = page.getByRole('heading', { name: 'Output modes', level: 1 });
    const header = page.getByRole('navigation', { name: 'Main', exact: true });
    const home = sidebar.getByRole('link', { name: 'Home', exact: true });
    const contents = page.locator('.theme-doc-toc-desktop');
    const pageScrollbar = page.locator('.os-scrollbar-vertical.os-theme-codegena-window');

    const thumb = pageScrollbar.locator('.os-scrollbar-handle');
    const thumbColor = await readSettledColor(thumb, 'background-color');

    const expectedScrollbarColor = `${thumbColor} rgba(0, 0, 0, 0)`;

    await expect(sidebar).toHaveCSS('scrollbar-color', expectedScrollbarColor);
    await expect(contents).toHaveCSS('scrollbar-color', expectedScrollbarColor);

    const headerBottom = await header.evaluate((element) => (
      element.getBoundingClientRect().bottom
    ));

    await heading.hover();
    await page.mouse.wheel(0, 240);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
    await expect.poll(() => home.evaluate((element) => (
      element.getBoundingClientRect().top
    ))).toBeGreaterThanOrEqual(headerBottom);
    await expect(home).toBeInViewport();
    expectNoDiagnostics();
  });

const firstSidebarExpansions = [
  { path: '/docs/overview/faq', category: 'JSON Schema', article: 'Type inference' },
  {
    path: '/docs/overview/promising-areas',
    category: 'Plugins',
    article: 'Zod, Probably never',
  },
] as const;

firstSidebarExpansions.forEach(({ path, category, article }) => {
  test(`DOCS-18 — first ${category} expansion gives the next section room @desktop-menu`,
    async ({ page }) => {
      const expectNoDiagnostics = observeLandingDiagnostics(page);

      await page.goto(path);

      const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });
      const toggle = sidebar.getByRole('button', { name: category, exact: true });

      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(await measureSidebarExpansionOverlap(toggle)).toBe(0);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(sidebar.getByRole('link', { name: article, exact: true }))
        .toBeVisible();
      expectNoDiagnostics();
    });
});

test('DOCS-19 — desktop contents highlight the active heading @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.goto('/docs/guide/get-started');

    const contents = page.locator('.theme-doc-toc-desktop');
    const library = contents.getByRole('link', {
      name: 'Use as a library',
      exact: true,
    });

    const assistant = contents.getByRole('link', {
      name: 'Use with an AI assistant',
      exact: true,
    });

    await expect(page.locator('html')).toHaveAttribute('data-has-hydrated', 'true');
    await expect(library).not.toHaveClass(/\btable-of-contents__link--active\b/);

    const inactiveColor = await readSettledColor(library, 'color');

    await assistant.click();
    await expect(assistant).toHaveClass(/\btable-of-contents__link--active\b/);
    await expect(assistant).not.toHaveCSS('color', inactiveColor);
    await expect(assistant).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await page.getByRole('heading', { name: 'Use with an AI assistant', level: 2 })
      .hover();

    const heading = page.getByRole('heading', { name: 'Use as a library', level: 2 });
    const scrollDistance = await heading.evaluate((element) => (
      element.getBoundingClientRect().top - 140
    ));

    await page.mouse.wheel(0, scrollDistance);
    await expect(library).toHaveClass(/\btable-of-contents__link--active\b/);
    await expect(library).not.toHaveCSS('color', inactiveColor);
    await expect(assistant).toHaveCSS('color', inactiveColor);
    expectNoDiagnostics();
  });

documentationPages.forEach(({ name, path }) => {
  test(`DOCS-13 — ${name} opens from landing navigation and docs`, async ({
    isMobile,
    page,
  }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.goto('/?testingMode=true');
    await scrollLandingTo(page, 800);
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('navigation', { name: 'Navigation drawer' })
      .getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('heading', { name, level: 1, exact: true }))
      .toBeVisible();

    await page.getByRole('navigation', { name: 'Main', exact: true })
      .getByRole('link', { name: 'Codegena home', exact: true }).click();
    await expect(page).toHaveURL('/');
    await page.getByRole('contentinfo', { name: 'Site footer' })
      .getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(path);
    await page.reload();
    await expect(page.getByRole('heading', { name, level: 1, exact: true }))
      .toBeVisible();
    await openDocumentationNavigation(page, isMobile);

    const navigation = page.getByRole('navigation', { name: 'Main', exact: true });

    await expect(navigation.getByRole('link', { name, exact: true }).first())
      .toHaveAttribute('aria-current', 'page');
    await expect(navigation.getByRole('link', { name: 'Docs', exact: true }).first())
      .not.toHaveAttribute('aria-current', 'page');
    expectNoDiagnostics();
  });
});

test('DOCS-14 — documentation policies open from the landing overlay', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await scrollLandingTo(page, 800);
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('region', { name: 'Navigation overlay' })
    .getByRole('link', { name: 'Personal data privacy', exact: true }).click();
  await expect(page).toHaveURL('/docs/quality/personal-data-privacy');
  await expect(page.getByRole('heading', { name: 'Personal data privacy', level: 1 }))
    .toBeVisible();
  expectNoDiagnostics();
});
