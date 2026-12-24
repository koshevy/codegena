import { expect, test } from '../fixtures';
import {
  freezeSvgAnimation,
  getInteractiveLandingFeatures,
  observeLandingDiagnostics,
  scrollLandingTo,
  waitForLandingFeatures,
} from './landing-journey';

test('03.00 — the playground peels away as ideology contours shrink', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');

  const playground = getInteractiveLandingFeatures(page);

  const ideology = page.getByRole('region', {
    name: 'Complexity management',
  });

  const stage = playground.locator(':scope > div');
  const pattern = ideology.getByTestId('ideology-contours');

  const boundary = await playground.evaluate((element) => (
    window.scrollY + element.getBoundingClientRect().bottom - window.innerHeight
  ));

  const viewportHeight = await page.evaluate(() => window.innerHeight);

  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 0.15));

  const initialStageWidth = await stage.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  const initialPatternWidth = await pattern.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 0.4));

  const peeledStageWidth = await stage.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  expect(peeledStageWidth).toBeLessThan(initialStageWidth);
  await expect(ideology).toBeInViewport();

  const stageCorners = await stage.evaluate((element) => {
    const styles = getComputedStyle(element);

    return {
      bottom: Number(styles.borderBottomLeftRadius.replace('px', '')),
      top: Number(styles.borderTopLeftRadius.replace('px', '')),
    };
  });

  expect(stageCorners.top > 0).toBe(isMobile);
  expect(stageCorners.bottom).toBeGreaterThan(0);

  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 0.9));

  const narrowStageWidth = await stage.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 0.8));

  const reversedStageWidth = await stage.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  expect(reversedStageWidth).toBeGreaterThan(narrowStageWidth);
  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 0.7));

  const visiblePatternWidth = await pattern.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 1.2));

  const smallerPatternWidth = await pattern.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  expect(visiblePatternWidth).toBeLessThan(initialPatternWidth);
  expect(smallerPatternWidth).toBeLessThan(visiblePatternWidth);
  await expect(ideology.getByText('07 / THE IDEOLOGY')).toBeVisible();

  await scrollLandingTo(page, Math.floor(boundary + viewportHeight * 0.7));

  const reversedPatternWidth = await pattern.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  expect(reversedPatternWidth).toBeGreaterThan(smallerPatternWidth);

  await scrollLandingTo(page, Math.floor(boundary - viewportHeight * 0.3));
  await expect(playground.getByText('06 / UNIFIED UI')).toBeVisible();

  const fullStageWidth = await stage.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  const viewportWidth = await page.evaluate(() => window.innerWidth);

  expect(fullStageWidth).toBeGreaterThan(viewportWidth * 0.99);

  await scrollLandingTo(page, Math.floor(boundary - viewportHeight * 1.2));
  await expect(playground.getByText('06 / UNIFIED UI')).toBeVisible();

  await scrollLandingTo(page, Math.floor(boundary - viewportHeight * 1.9));
  await expect(playground.getByText('05 / IDE PLUGINS')).toBeVisible();

  expectNoDiagnostics();
});

test('03.01 — the ideology explains five ways to manage complexity', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');

  const ideology = page.getByRole('region', {
    name: 'Complexity management',
  });

  await waitForLandingFeatures(page);
  await ideology.scrollIntoViewIfNeeded();
  await expect(ideology.getByText('07 / THE IDEOLOGY')).toBeVisible();
  await expect(ideology).toContainText('the most efficient way to save human effort');

  const items = ideology.getByRole('listitem');

  await expect(items).toHaveCount(5);

  const principles = [
    ['Spec first', 'OpenAPI and business-level specifications'],
    ['Generate', 'consistent logic across codebases'],
    ['Extend', 'EJS templates or AST-based generators'],
    ['Explore', 'search, graph views, and a virtual file system'],
    ['Collaborate (soon)', 'one auditable process'],
  ] as const;

  for (const [index, [title, description]] of principles.entries()) {
    const item = items.nth(index);

    await item.scrollIntoViewIfNeeded();
    await expect(item).toBeInViewport();
    await expect(item.getByRole('heading', { name: title })).toBeVisible();
    await expect(item).toContainText(description);
  }

  expectNoDiagnostics();
});

test('03.02 — the footer groups documentation and project links', async ({ page }) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');

  const footer = page.getByRole('contentinfo', { name: 'Site footer' });

  await waitForLandingFeatures(page);
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toBeInViewport();

  const wordmark = footer.getByRole('img', { name: 'Codegena wordmark' });

  await expect(wordmark).toBeVisible();

  const navigation = footer.getByRole('navigation', {
    name: 'Footer navigation',
  });

  await expect(navigation.getByRole('heading')).toHaveText([
    'Overview', 'Resources', 'Quality', 'Project info', 'Links',
  ]);

  const resources = navigation.getByRole('region', { name: 'Resources' });
  const quality = navigation.getByRole('region', { name: 'Quality' });
  const projectInfo = navigation.getByRole('region', { name: 'Project info' });
  const links = navigation.getByRole('region', { name: 'Links', exact: true });

  await expect(resources.getByRole('link', { name: 'Full documentation' }))
    .toHaveAttribute('href', '/docs/');
  await expect(quality.getByRole('link', { name: 'Terms of use' }))
    .toHaveAttribute('href', '/docs/quality/terms-of-use');
  await expect(projectInfo.getByRole('link', { name: 'For sponsors and investors' }))
    .toHaveAttribute('href', '/docs/for-investors-and-sponsors');
  await expect(links.getByRole('link', { name: 'GitHub' }))
    .toHaveAttribute('href', 'https://github.com/koshevy/codegena');
  await expect(links.getByRole('link', { name: 'X (Twitter)', exact: true }))
    .toHaveAttribute('href', 'https://x.com/koshevy');
  await expect(links.getByRole('link', { name: 'LinkedIn', exact: true }))
    .toHaveAttribute('href', 'https://www.linkedin.com/in/koshevy/');
  await expect(links.getByRole('link')).toHaveCount(3);

  const version = footer.getByRole('paragraph');

  await expect(version).toHaveText(/^Core version: \d+\.\d+\.\d+/);
  await expect(footer.getByRole('link', { name: 'koshevy@gmail.com' })).toHaveCount(0);

  await page.evaluate(() => document.fonts.ready);
  await freezeSvgAnimation(wordmark);
  await expect(footer).toHaveScreenshot('03-02-site-footer.png');

  expectNoDiagnostics();
});
