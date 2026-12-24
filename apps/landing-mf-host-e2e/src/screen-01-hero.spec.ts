import { type Locator, type Page } from '@playwright/test';
import assert from 'node:assert/strict';

import { expect, test } from '../fixtures';
import {
  freezeSvgAnimation,
  getInteractiveLandingFeatures,
  observeLandingDiagnostics,
  scrollLandingTo,
  scrollToFirstJsonExample,
  waitForGeneratedCodeIllustration,
  waitForWelcomeEntrance,
} from './landing-journey';

const openingHeading = 'Codegena — OpenAPI and JSON Schema to TypeScript Generator';
const finalHeading = 'You don\'t need expensive models. You need deterministic tools.';

const expectedPrompt = `Read https://codegena.dev/llms.txt.
Use npx oas3ts to generate TypeScript for the 'onepassword-connect' example.
Also show graph in web UI and tell me how can I use Codegena to improve my productivity.`;

const navigationLabels = [
  'Docs',
  'Roadmap and status',
  'Comparisons',
  'Blog',
  'About',
  'Contacts',
  'GitHub',
  'Get started',
  'Playground',
] as const;

test('01.02 — the desktop headline moves between whole-pixel scroll steps', {
  tag: '@desktop-effects',
}, async ({ page }) => {
  await page.goto('/');
  await waitForWelcomeEntrance(page);
  await scrollLandingTo(page, 260);

  const track = page.getByRole('region', { name: 'Welcome' })
    .locator('.PhraseLine__track').first();

  await expect(track).toBeVisible();
  await page.mouse.move(32, 160);

  const recording = track.evaluate(async (element) => {
    const readPosition = (): { x: number; scrollY: number } => {
      const transform = new DOMMatrix(getComputedStyle(element).transform);

      return { x: transform.m41, scrollY: window.scrollY };
    };

    const samples = [readPosition()];
    const { dataset } = element as HTMLElement;

    dataset['motionCapture'] = 'running';

    for (let index = 0; index < 180; index += 1) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      samples.push(readPosition());

      if (!dataset['motionCapture']) {
        break;
      }
    }

    return samples;
  });

  await expect(track).toHaveAttribute('data-motion-capture', 'running');

  await page.mouse.wheel(0, 28);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(265);
  await expect(page.locator('html')).not.toHaveClass(/\blenis-scrolling\b/);
  await track.evaluate((element) => {
    delete (element as HTMLElement).dataset['motionCapture'];
  });

  const frames = await recording;
  const first = frames[0];
  const last = frames.at(-1);

  assert(last, 'The desktop headline recording has a final frame.');

  const scrollDistance = last.scrollY - first.scrollY;

  expect(scrollDistance).toBeGreaterThan(5);

  const horizontalStep = (last.x - first.x) / scrollDistance;

  const hasFractionalMovement = frames.some(({ x }) => {
    const steps = (x - first.x) / horizontalStep;

    return Math.abs(steps - Math.round(steps)) > 0.15;
  });

  expect(hasFractionalMovement).toBe(true);
});

async function expectMenuActionPlacement(
  navigation: Locator,
  isNarrow: boolean,
): Promise<void> {
  // Sample one animation frame so the entering drawer cannot shift between reads.
  const [
    docs,
    roadmap,
    started,
    playground,
    theme,
  ] = await navigation.getByRole('link')
    .filter({ hasText: /^(Docs|Roadmap and status|Get started|Playground)$/ })
    .or(navigation.getByRole('group', { name: 'Theme', exact: true }))
    .evaluateAll((elements) => elements.map((element) => {
      const { bottom, x, y, width } = element.getBoundingClientRect();

      return { bottom, x, y, width };
    }));

  if (!docs || !started || !playground || !roadmap) {
    throw new Error('The menu links must be visible to check their columns.');
  }

  expect(started.x).toBeCloseTo(playground.x, 0);

  if (isNarrow) {
    expect(started.x).toBeCloseTo(docs.x, 0);

    return;
  }

  expect(started.x).toBeGreaterThan(docs.x + docs.width);
  expect(playground.y - started.y).toBeCloseTo(roadmap.y - docs.y, 0);

  if (!theme) {
    throw new Error('The desktop overlay must show its theme choices.');
  }

  expect(playground.bottom).toBeLessThanOrEqual(theme.y);
}

async function revealLandingNavigation(page: Page): Promise<Locator> {
  const menuToggle = page.getByRole('button', {
    name: 'Open navigation menu',
  });

  if (await menuToggle.isVisible()) {
    await menuToggle.click();

    return page.getByRole('navigation', { name: 'Navigation drawer' });
  }

  return page.getByRole('banner', { name: 'Landing navigation' });
}

async function expectSecondScreenPeelClearance(
  page: Page,
  hasProgressLine: boolean,
): Promise<void> {
  const stageTop = await page.getByRole('region', {
    name: 'Landing feature sections',
  }).evaluate((section) => (
    section.firstElementChild?.getBoundingClientRect().top ?? Infinity
  ));

  const welcome = page.getByRole('region', { name: 'Welcome' });
  const buttonBounds = await welcome.getByRole('link', {
    name: 'Playground',
    exact: true,
  }).boundingBox();

  const footerBounds = await welcome.getByText('SCROLL TO DISCOVER').boundingBox();
  const viewportHeight = await page.evaluate(() => window.innerHeight);

  if (!buttonBounds) {
    throw new Error('Hero actions must be visible beside the second-screen peel.');
  }

  const hasMissingProgressLine = hasProgressLine && !footerBounds;

  if (hasMissingProgressLine) {
    throw new Error('The progress line must stay visible on wide screens.');
  }

  expect(viewportHeight - stageTop).toBeGreaterThanOrEqual(20);
  expect(stageTop - buttonBounds.y - buttonBounds.height)
    .toBeGreaterThanOrEqual(32);
  if (footerBounds) {
    expect(stageTop - footerBounds.y - footerBounds.height)
      .toBeGreaterThanOrEqual(0);
  }
}

test('01.01 — welcome screen opens with the brand and primary actions', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);
  await freezeSvgAnimation(page.getByRole('img', { name: 'Codegena logo' }));

  await expect(page).toHaveTitle(openingHeading);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('heading', {
    level: 1,
    name: openingHeading,
  })).toBeVisible();
  await expect(page.getByRole('paragraph').filter({
    hasText: 'AI-friendly, deterministic code generation from OpenAPI',
  })).toBeVisible();
  await expect(page.getByRole('img', {
    name: 'Codegena logo',
  })).toBeVisible();

  const playground = page.getByRole('region', { name: 'Welcome' })
    .getByRole('link', { name: 'Playground', exact: true });

  await expect(playground).toBeVisible();
  await expect(playground).toBeEnabled();
  await expect(page.getByRole('button', {
    name: 'How to install',
  })).toBeVisible();
  await expect(page.getByRole('status', {
    includeHidden: true,
    name: 'Landing section 1 of 8',
  })).toBeVisible({ visible: !isMobile });

  await expect(page.getByRole('progressbar', { name: 'Loading landing content' }))
    .toBeHidden();
  await expect(page).toHaveScreenshot('01-01-welcome.png');
  expectNoDiagnostics();
});

test('01.02 — scrolling transforms the welcome into the next screen', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);
  await freezeSvgAnimation(page.getByRole('img', { name: 'Codegena logo' }));

  await scrollLandingTo(page, 75);
  await expect(page.getByRole('heading', {
    level: 1,
    name: openingHeading,
  })).toBeVisible();
  await expect(page.getByRole('paragraph').filter({
    hasText: 'AI-friendly, deterministic code generation from OpenAPI',
  })).toBeVisible();
  await expect.soft(page).toHaveScreenshot('01-02-title-starts-moving.png');
  expectNoDiagnostics();

  await scrollLandingTo(page, 220);
  await expect(page.getByRole('paragraph').filter({
    hasText: 'The main idea is to stop spending tokens',
  })).toBeVisible();
  await expect.soft(page).toHaveScreenshot('01-03-intro-starts-changing.png');
  expectNoDiagnostics();

  await scrollLandingTo(page, 450);
  await expect(page.getByRole('paragraph').filter({
    hasText: 'The main idea is to stop spending tokens',
  })).toBeVisible();
  await expect.soft(page).toHaveScreenshot('01-04-idea-replaces-intro.png');
  expectNoDiagnostics();

  await scrollLandingTo(page, 550);
  await expect(page.getByText('npx oas3ts --help')).toBeVisible();
  await expect.soft(page).toHaveScreenshot('01-05-install-and-prompt-enter.png');
  expectNoDiagnostics();

  await scrollLandingTo(page, 790);
  await expect(page.getByRole('heading', {
    name: 'Prompt for your AI assistant',
  })).toBeVisible();
  await expect(page.getByRole('textbox', {
    name: 'Prompt to copy into your AI assistant',
  })).toHaveValue(expectedPrompt);
  await expect(page.getByRole('button', {
    name: 'See more',
  })).toBeVisible();

  const title = page.getByRole('heading', { level: 1 });
  const titleColor = await title.evaluate((heading) => getComputedStyle(heading).color);
  const closingLine = title.getByText('You need deterministic tools.', { exact: true });

  await expect(closingLine).not.toHaveCSS('color', titleColor);
  await expect.soft(page).toHaveScreenshot('01-06-prompt-ready.png');
  expectNoDiagnostics();

  await scrollLandingTo(page, 900);
  await expect(page.getByRole('heading', {
    level: 1,
    name: finalHeading,
  })).toBeVisible();
  await expect(closingLine).toHaveCSS('color', titleColor);

  const lineSpacing = await title.evaluate((element) => {
    const { fontSize, lineHeight } = getComputedStyle(element);
    const lineHeightPixels = Number(lineHeight.replace('px', ''));
    const fontSizePixels = Number(fontSize.replace('px', ''));
    const [first, second] = element.querySelectorAll('.PhraseLine__closing');

    if (!first || !second) {
      return null;
    }

    return {
      lineHeightRatio: lineHeightPixels / fontSizePixels,
      rowDistance: Math.round(
        second.getBoundingClientRect().top - first.getBoundingClientRect().top,
      ),
      computedLineHeight: Math.round(lineHeightPixels),
    };
  });

  expect(lineSpacing?.lineHeightRatio).toBeCloseTo(1.2);
  expect(lineSpacing?.rowDistance)
    .toBeGreaterThanOrEqual(lineSpacing?.computedLineHeight ?? 0);
  await expect.soft(page).toHaveScreenshot('01-07-final-headline.png');
  expectNoDiagnostics();

  await scrollToFirstJsonExample(page);
  await waitForGeneratedCodeIllustration(page);
  await expect(page.getByRole('region', {
    name: 'Landing feature sections',
  })).toBeVisible();
  await expect(page.getByRole('heading', {
    name: 'Most detailed JSON Schema support',
  })).toBeVisible();
  await expect.soft(page).toHaveScreenshot('01-08-second-screen.png');
  expectNoDiagnostics();
});

test('01.02 — the desktop hero headline stays visible as the prompt enters', {
  tag: '@desktop-effects',
}, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);

  const title = page.getByRole('heading', { level: 1 });
  const phrases = title.locator('.PhraseGroup__phrase, .PhraseLine__closing');

  for (const scrollTop of [550, 650, 750]) {
    await scrollLandingTo(page, scrollTop);
    await expect.poll(() => phrases.evaluateAll((elements) => (
      elements.some((element) => {
        const { left, right, top, bottom, width } = element.getBoundingClientRect();
        const visibleWidth = Math.min(right, window.innerWidth) - Math.max(left, 0);
        const isOnScreen = width > 0 && visibleWidth >= width / 2
          && top >= 0 && bottom <= window.innerHeight;

        return isOnScreen && element.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        });
      })
    )), { message: `Headline text is on screen at scroll position ${scrollTop}` })
      .toBe(true);
  }

  const firstLine = title.getByText('You don\'t need expensive models.', { exact: true });
  const secondLine = title.getByText('You need deterministic tools.', { exact: true });

  await scrollLandingTo(page, 820);
  await expect(firstLine).toBeInViewport({ ratio: 1 });

  for (const scrollTop of [870, 930, 870]) {
    await scrollLandingTo(page, scrollTop);
    await expect(title).toHaveAccessibleName(finalHeading);
    await expect(firstLine).toBeInViewport({ ratio: 1 });
    await expect(secondLine).toBeInViewport({ ratio: 1 });
    await expect(firstLine).toHaveCSS('opacity', '1');
    await expect(secondLine).toHaveCSS('opacity', '1');
  }
});

test('01.05 — How to install and See more lead to the prompt and feature story', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);

  const howToInstall = page.getByRole('button', { name: 'How to install' });
  const initialActionWidth = await howToInstall.evaluate((element) => (
    element.getBoundingClientRect().width
  ));

  await howToInstall.click();
  await expect(page.getByRole('heading', {
    name: 'Prompt for your AI assistant',
  })).toBeVisible();
  await expect(page.getByRole('heading', {
    level: 1,
    name: finalHeading,
  })).toBeVisible();
  await expect(page.getByRole('button', { name: 'See more' })).toBeVisible();
  await expect.poll(async () => page.evaluate(() => window.scrollY))
    .toBe(900);

  const nextActionWidth = await page.getByRole('button', {
    name: 'See more',
  }).evaluate((element) => element.getBoundingClientRect().width);

  expect(nextActionWidth).toBe(initialActionWidth);
  await expectSecondScreenPeelClearance(page, !isMobile);

  await scrollLandingTo(page, 790);
  await expectSecondScreenPeelClearance(page, !isMobile);

  await page.getByRole('button', { name: 'See more' }).click();
  await expect(page.getByRole('heading', {
    name: 'Most detailed JSON Schema support',
  })).toBeInViewport();

  expectNoDiagnostics();
});

test('01.05 — the hero Playground link opens the 1Password example', async ({ page }) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);

  const encodedSpec = encodeURIComponent('/specifications/one-password.json');
  const onePassword = new URL(`/playground/${encodedSpec}?testingMode=true`, page.url());

  await page.getByRole('region', { name: 'Welcome' })
    .getByRole('link', { name: 'Playground', exact: true }).click();
  await expect(page).toHaveURL(onePassword.href);
  await expect(page.getByRole('dialog', {
    name: '1Password small API set (67 declarations) demo',
  })).toBeVisible();
  expectNoDiagnostics();
});

test('01.07 — the code illustration finishes entering before visual capture', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);
  await scrollLandingTo(page, 1900);
  await waitForGeneratedCodeIllustration(page);

  const illustration = page.getByRole('group', {
    name: 'Feature illustration',
  });

  // A second wait here would conceal an early readiness signal from the helper.
  const transform = await illustration.evaluate((element) => (
    getComputedStyle(element).transform
  ));

  expect(transform).toBe('none');
  await expect(page.getByRole('region', {
    name: 'Generated TypeScript examples',
  })).toBeVisible();
  expectNoDiagnostics();
});

test('01.06 — navigation presents the same links at wide and narrow widths', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  const expectedLabels = navigationLabels.filter((name) => (
    !isMobile || name !== 'GitHub'
  ));

  await page.goto('/?testingMode=true');

  const topNavigation = page.getByRole('navigation', {
    name: 'Main navigation',
  });

  const drawerToggle = page.getByRole('button', {
    name: 'Open navigation menu',
  });

  await expect(topNavigation).toBeVisible({ visible: !isMobile });
  await expect(drawerToggle).toBeVisible({ visible: !!isMobile });

  const navigation = await revealLandingNavigation(page);

  for (const name of expectedLabels) {
    await expect(navigation.getByRole('link', { name })).toBeVisible();
  }

  await expect(navigation.getByRole('link', { name: 'Comparisons', exact: true }))
    .toHaveAttribute('href', '/docs/overview/comparisons');

  const drawerNavigation = page.getByRole('navigation', {
    name: 'Navigation drawer',
  });

  await page.keyboard.press('Escape');
  await expect(drawerNavigation).toBeHidden();

  await scrollLandingTo(page, 120);
  await expect(drawerToggle).toBeVisible();

  const scrollBeforeMenu = await page.evaluate(() => window.scrollY);

  await drawerToggle.click();
  await expect(drawerNavigation).toBeVisible();
  await expect(drawerNavigation.getByRole('link')).toHaveText(expectedLabels);
  await expectMenuActionPlacement(drawerNavigation, isMobile);
  await expect(page.getByRole('region', { name: 'Navigation overlay' })
    .getByRole('img', { name: 'Codegena wordmark' })).toBeVisible();

  for (const name of expectedLabels) {
    await expect(drawerNavigation.getByRole('link', { name })).toBeVisible();
  }

  const overlayContact = page.getByRole('group', {
    name: 'Navigation contact',
  });
  const socialLinks = overlayContact.getByRole('navigation', {
    name: 'Social links',
  });

  const policies = page.getByRole('region', { name: 'Navigation overlay' })
    .getByRole('navigation', { name: 'Policies' });

  for (const name of ['Security', 'Personal data privacy']) {
    await expect(policies.getByRole('link', { name })).toBeVisible();
  }

  const socialProfiles = [
    { name: 'X', href: 'https://x.com/koshevy' },
    { name: 'GitHub', href: 'https://github.com/koshevy/codegena' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/koshevy/' },
  ];

  for (const { name, href } of socialProfiles) {
    const link = socialLinks.getByRole('link', { name, exact: true });

    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', href);
  }

  await expect(overlayContact.getByText('Alexander Koshevoy · 2018–2026'))
    .toBeVisible({ visible: !isMobile });

  const emailLink = overlayContact.getByRole('link', {
    name: 'koshevy@gmail.com',
  });

  await expect(emailLink).toBeVisible({ visible: !isMobile });

  const linkAtMenuEnd = overlayContact.getByRole('link').last();

  await page.keyboard.press('Shift+Tab');
  await expect(linkAtMenuEnd).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(drawerNavigation).toBeHidden();
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBeforeMenu);

  await drawerToggle.click();
  await expect(drawerNavigation).toBeVisible();

  await page.getByRole('button', { name: 'Close navigation menu' }).click();
  await expect(drawerNavigation).toBeHidden();

  await drawerToggle.click();
  await expect(drawerNavigation).toBeVisible();

  await drawerNavigation.getByRole('link', { name: 'Comparisons', exact: true }).click();
  await expect(drawerNavigation).toBeHidden();
  await expect(page).toHaveURL('/docs/overview/comparisons');
  await expect(page.getByRole('heading', {
    name: 'Comparisons', level: 1, exact: true,
  })).toBeVisible();

  expectNoDiagnostics();
});

test('01.03 — copy the complete prompt for an AI assistant', async ({
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/?testingMode=true');
  await scrollLandingTo(page, 790);

  const prompt = page.getByRole('textbox', {
    name: 'Prompt to copy into your AI assistant',
  });

  const copyButton = page.getByRole('button', {
    name: 'Copy prompt to clipboard',
  });

  await expect(prompt).toHaveValue(expectedPrompt);
  await expect(copyButton).toBeVisible();

  await prompt.click();
  await page.keyboard.press('Tab');
  await expect(copyButton).toBeFocused();
  await expect(page.getByRole('tooltip', {
    name: 'Copy prompt to clipboard',
  })).toBeVisible();

  await copyButton.click();

  await expect.poll(async () => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(expectedPrompt);
  expectNoDiagnostics();
});

async function waitForBackdropIllustration(
  page: Page,
  isMobile: boolean,
): Promise<void> {
  // The code illustration is below the entrance trigger on a narrow viewport.
  if (!isMobile) {
    await waitForGeneratedCodeIllustration(page);
  }
}

test('01.04 — the hero backdrop continues beside the entering playground', async ({
  isMobile,
  page,
}) => {
  const expectNoDiagnostics = observeLandingDiagnostics(page);

  await page.goto('/?testingMode=true');
  await waitForWelcomeEntrance(page);

  const playground = getInteractiveLandingFeatures(page);
  const overlapScrollPoint = await playground.evaluate((element) => (
    window.scrollY + element.getBoundingClientRect().top - window.innerHeight / 2
  ));

  await scrollLandingTo(page, overlapScrollPoint);
  await expect(page.getByRole('region', {
    name: 'Welcome',
  }).getByRole('status', {
    includeHidden: true,
    name: 'Landing section 1 of 8',
  })).toBeVisible({ visible: !isMobile });
  await expect(page.getByRole('heading', {
    name: 'Most detailed JSON Schema support',
  })).toBeVisible();
  await waitForBackdropIllustration(page, isMobile);
  await expect(page).toHaveScreenshot('01-09-hero-backdrop-entrance.png');
  expectNoDiagnostics();
});
