import type { Page } from '@playwright/test';

import { expect, test } from '../fixtures';
import {
  measureSidebarExpansionOverlap,
  openDocumentationNavigation,
} from './documentation-journey';
import { observeLandingDiagnostics, scrollLandingTo } from './landing-journey';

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

  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toMatch(/^text\/plain/);
  expect(await response.text()).toContain('# Codegena');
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
    name: 'Generate TypeScript',
    exact: true,
  });
  const bodyFontSize = await page.getByRole('article').getByRole('paragraph')
    .first().evaluate((element) => getComputedStyle(element).fontSize);

  await expect(contentsLink).toHaveCSS('font-size', bodyFontSize);
  await contentsLink.click();
  await expect(page).toHaveURL('/docs/guide/get-started#generate-typescript');
  await expect(page.getByRole('heading', { name: /^Generate TypeScript/ }))
    .toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL('/docs/guide/get-started');
  await page.goForward();
  await expect(page).toHaveURL('/docs/guide/get-started#generate-typescript');
  await page.reload();
  await expect(page.getByRole('heading', { name: /^Generate TypeScript/ }))
    .toBeInViewport();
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
    await expect(sections.locator(':scope > div > a')).toHaveText([
      'Overview',
      'Guide',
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

    await expect(articleText).toHaveCSS('font-size', '15px');
    await expect(articleText).toHaveCSS('line-height', '24px');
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
      name: 'Codegena documentation', level: 1,
    })).toBeVisible();
    expectNoDiagnostics();
  });

const documentationPages = [
  { name: 'Roadmap and status', path: '/docs/roadmap-and-status' },
  { name: 'About', path: '/docs/about' },
  { name: 'Contacts', path: '/docs/contacts' },
] as const;

test('DOCS-17 — the sticky sidebar uses page scrolling @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/docs/guide/get-started');

    const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });
    const overview = sidebar.getByText('Overview', { exact: true });
    const titleRow = overview.locator('../..');

    const pageScrollbar = page.locator('.os-scrollbar-vertical.os-theme-codegena-window');
    const sidebarFrame = page.locator('.theme-doc-sidebar-container > div');

    await expect(pageScrollbar).toHaveCSS('--os-size', '7px');
    await expect(sidebarFrame).toHaveCSS('position', 'sticky');
    await expect(sidebar).toHaveCSS('overflow-y', 'visible');

    await overview.hover();
    await expect(titleRow).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(overview).toHaveCSS('text-transform', 'uppercase');
    await expect(sidebar.getByRole('list').first()).toHaveCSS('padding-bottom', '32px');

    const frameTop = await sidebarFrame.evaluate((element) => (
      element.getBoundingClientRect().top
    ));

    await page.mouse.wheel(0, 320);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect.poll(() => sidebar.evaluate((element) => element.scrollTop)).toBe(0);
    await expect.poll(() => sidebarFrame.evaluate((element) => (
      element.getBoundingClientRect().top
    ))).toBeCloseTo(frameTop);
    await expect(pageScrollbar).toHaveCSS('opacity', '1');

    await sidebar.getByRole('button', { name: 'Plugins', exact: true }).click();
    await sidebar.getByRole('button', { name: 'Tools', exact: true }).click();
    await page.keyboard.press('Home');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.getByRole('heading', { name: 'Get started', level: 1 }).hover();

    const expandedScroll = await sidebarFrame.evaluate((element) => (
      element.getBoundingClientRect().height - window.innerHeight
    ));

    expect(expandedScroll).toBeGreaterThan(0);
    await page.mouse.wheel(0, Math.ceil(expandedScroll) + 8);

    const bottomOffset = (): Promise<number> => sidebarFrame.evaluate((element) => (
      element.getBoundingClientRect().bottom - window.innerHeight
    ));

    await expect.poll(bottomOffset).toBeCloseTo(0, 0);

    const pinnedPageScroll = await page.evaluate(() => window.scrollY);

    await page.mouse.wheel(0, 24);
    await expect.poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(pinnedPageScroll);
    await expect.poll(bottomOffset).toBeCloseTo(0, 0);
    await expect.poll(() => sidebar.evaluate((element) => element.scrollTop)).toBe(0);

    const blog = sidebar.getByRole('link', { name: 'Blog', exact: true });

    await expect(blog).toBeInViewport();
    await page.setViewportSize({ width: 1440, height: 1104 });
    await expect.poll(bottomOffset).toBeCloseTo(0, 0);
    await page.setViewportSize({ width: 1440, height: 1024 });
    await expect.poll(bottomOffset).toBeCloseTo(0, 0);
    await page.mouse.wheel(0, -(Math.ceil(expandedScroll) + 8));
    await expect.poll(() => sidebarFrame.evaluate((element) => (
      element.getBoundingClientRect().top
    ))).toBeCloseTo(frameTop, 0);
    await expect(overview).toBeInViewport();

    const topPinnedScroll = await page.evaluate(() => window.scrollY);

    expect(topPinnedScroll).toBeGreaterThan(8);
    await page.mouse.wheel(0, -8);
    await expect.poll(() => page.evaluate(() => window.scrollY))
      .toBeLessThan(topPinnedScroll);
    await expect.poll(() => sidebarFrame.evaluate((element) => (
      element.getBoundingClientRect().top
    ))).toBeCloseTo(frameTop, 0);
    await expect.poll(() => sidebar.evaluate((element) => element.scrollTop)).toBe(0);
    expectNoDiagnostics();
  });

test('DOCS-18 — first sidebar expansion gives the next section room @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.goto('/docs/overview/promising-areas');

    const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });
    const plugins = sidebar.getByRole('button', { name: 'Plugins', exact: true });
    const overlap = await measureSidebarExpansionOverlap(plugins);

    expect(overlap).toBe(0);
    await expect(plugins).toHaveAttribute('aria-expanded', 'true');
    await expect(sidebar.getByRole('link', { name: 'Zod, Probably never' }))
      .toBeVisible();
    expectNoDiagnostics();
  });

test('DOCS-19 — desktop contents highlight the active heading @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.goto('/docs/guide/get-started');

    const contents = page.locator('.theme-doc-toc-desktop');
    const generate = contents.getByRole('link', {
      name: 'Generate TypeScript',
      exact: true,
    });
    const install = contents.getByRole('link', { name: 'Install', exact: true });
    const inactiveColor = await generate.evaluate((link) => getComputedStyle(link).color);

    await install.click();
    await expect(install).toHaveClass(/\btable-of-contents__link--active\b/);
    await expect(install).not.toHaveCSS('color', inactiveColor);
    await expect(install).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await page.getByRole('heading', { name: 'Install', level: 2 }).hover();

    const heading = page.getByRole('heading', { name: 'Generate TypeScript', level: 2 });
    const scrollDistance = await heading.evaluate((element) => (
      element.getBoundingClientRect().top - 140
    ));

    await page.mouse.wheel(0, scrollDistance);
    await expect(generate).toHaveClass(/\btable-of-contents__link--active\b/);
    await expect(generate).not.toHaveCSS('color', inactiveColor);
    await expect(install).toHaveCSS('color', inactiveColor);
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

    const footer = page.getByRole('contentinfo', { name: 'Site footer' });

    await footer.getByRole('link', { name: 'Codegena home' }).click();
    await expect(page).toHaveURL('/');
    await footer.getByRole('link', { name, exact: true }).click();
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
