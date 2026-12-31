import { themeModeStorageKey, writeStoredThemeMode } from '@codegena/ui-theme/theme-mode';
import { returningVisitorConsent } from '@codegena/util-e2e/options';
import { expect } from '@mobilewright/test';
import { type Device, Page, type Screen } from 'mobilewright';
import { randomUUID } from 'node:crypto';

import { getMobileFeatureProgress } from '../mobile-feature-progress';

const landingOrigin = process.env['BASE_URL'] ?? 'http://127.0.0.1:8104';

// Safari exposes only the active tab in its native tree. Attach by the test URL.
export async function attachSafariTab(device: Device, url: string): Promise<Page> {
  const bridge = device.driver.webViewBridge;

  if (!bridge) {
    throw new Error('Safari WebView support is required');
  }

  const findTab = async (): Promise<{ id: string } | undefined> => {
    const tabs = await bridge.listWebViews();

    return tabs.find(({ url: tabUrl }) => tabUrl === url);
  };

  await expect.poll(findTab).toBeDefined();

  const tab = await findTab();

  if (!tab) {
    throw new Error('The Safari test tab is unavailable');
  }

  return Page.attach(await bridge.attachWebView(tab.id));
}

export async function scrollToFeatureProgress(
  page: Page,
  progress: number,
): Promise<void> {
  await page.evaluate((fraction) => {
    const story = document.querySelector('[aria-label="Landing feature sections"]');

    if (!story) {
      return;
    }

    const { top, height } = story.getBoundingClientRect();
    const scrollDistance = (height - window.innerHeight) * fraction;

    window.scrollTo({ top: window.scrollY + top + scrollDistance, behavior: 'instant' });
  }, getMobileFeatureProgress(progress));
}

export async function expectFeatureProgress(page: Page, progress: number): Promise<void> {
  const fraction = getMobileFeatureProgress(progress);

  await expect.poll(() => page.evaluate((target) => {
    const story = document.querySelector('[aria-label="Landing feature sections"]');

    if (!story) {
      return Infinity;
    }

    const { top, height } = story.getBoundingClientRect();
    const targetOffset = (height - window.innerHeight) * target;

    return Math.abs(top + targetOffset);
  }, fraction), {
    message: 'The landing story is at the requested scroll checkpoint',
  }).toBeLessThanOrEqual(1);
}

export async function holdPreloaderSymbol(
  page: Page,
  symbol: string,
): Promise<() => Promise<void>> {
  const didShowSymbol = await page.evaluate((letter) => {
    const glyph = document.querySelector(
      `[data-playground-pending] .CodegenaPreloader__frame[aria-label="${letter}"]`,
    );

    if (!glyph?.parentElement) {
      return false;
    }

    const frames = [...glyph.parentElement.querySelectorAll('.CodegenaPreloader__frame')];
    const animations = glyph.parentElement.getAnimations({ subtree: true });
    const deadline = performance.now() + 1000;

    // The default glyph cycle takes 3.2 seconds. Sample one cycle within the deadline.
    animations.forEach((animation) => animation.updatePlaybackRate(4));

    return new Promise<boolean>((resolve) => {
      const waitForSymbol = (): void => {
        const isOnlySymbolVisible = frames.every((frame) => (
          getComputedStyle(frame).opacity === (frame === glyph ? '1' : '0')
        ));

        if (isOnlySymbolVisible) {
          animations.forEach((animation) => animation.pause());
          resolve(true);

          return;
        }

        if (performance.now() >= deadline) {
          resolve(false);

          return;
        }

        requestAnimationFrame(waitForSymbol);
      };

      waitForSymbol();
    });
  }, symbol);

  expect(didShowSymbol, `Only ${symbol} is visible within one second`).toBe(true);

  return () => page.evaluate(() => {
    const artwork = document.querySelector(
      '[data-playground-pending] [role="status"] svg',
    );
    const animations = artwork?.getAnimations({ subtree: true }) ?? [];

    animations.forEach((animation) => {
      animation.updatePlaybackRate(1);
      animation.play();
    });
  });
}

export async function waitForUnifiedUiHeading(page: Page): Promise<void> {
  await page.getByRole('heading', { name: 'Try the playground right here' })
    .waitFor({ state: 'visible' });

  await expect.poll(() => page.evaluate(() => {
    const traits = document.querySelector('[data-unified-ui="true"][data-blob-covering]');

    if (!traits) {
      return false;
    }

    const { opacity, transform } = getComputedStyle(traits);

    return opacity === '1' && transform === 'none';
  }), {
    message: 'The Playground heading finishes entering before capture',
  }).toBe(true);
}

export async function waitForCodePreview(page: Page, fileName: string): Promise<void> {
  await expect.poll(() => page.evaluate((file) => {
    const illustration = document.querySelector('[data-illustration="code"]');
    const viewport = illustration?.querySelector('.SlideWindow__viewport');
    const slide = viewport?.querySelector('[role="group"][aria-hidden="false"]');
    const scene = illustration?.querySelector('.FeatureIllustration__scene:not([inert])');

    if (!scene || !viewport || !slide) {
      return false;
    }

    const slideTop = slide.getBoundingClientRect().top;
    const viewportTop = viewport.getBoundingClientRect().top;

    return slide.getAttribute('aria-label')?.endsWith(`: ${file}`) === true
      && Math.abs(slideTop - viewportTop) <= 1;
  }, fileName), {
    message: `The ${fileName} preview is active and aligned`,
  }).toBe(true);
}

async function openSafariLanding(
  device: Device,
  request: { get: (url: string) => Promise<Pick<Response, 'text'>> },
  theme: 'dark' | 'light' = 'dark',
  { testingMode = true }: { testingMode?: boolean } = {},
): Promise<{ landingUrl: string; page: Page }> {
  const testingModeQuery = testingMode ? '&testingMode=true' : '';
  const landingUrl = `${landingOrigin}/?safariE2e=${randomUUID()}${testingModeQuery}`;

  await expect.poll(async () => {
    let html: string;

    try {
      const response = await request.get(landingUrl);

      html = await response.text();
    }
    catch {
      return false;
    }

    return html.includes('data-server-rendered="true"');
  }).toBe(true);

  const resetUrl = new URL(landingUrl);

  resetUrl.pathname = '/__safari-e2e/reset';
  await device.openUrl(resetUrl.href);

  const page = await attachSafariTab(device, landingUrl);

  // The caller reloads once after setting up both theme and consent.
  await page.evaluate(writeStoredThemeMode, { key: themeModeStorageKey, mode: theme });

  return { landingUrl, page };
}

export async function openFreshSafariLanding(
  ...args: Parameters<typeof openSafariLanding>
): ReturnType<typeof openSafariLanding> {
  const [device] = args;
  const { landingUrl, page } = await openSafariLanding(...args);

  // Safari can retain the consent choice after the reset response.
  await page.evaluate(
    (key) => localStorage.removeItem(key),
    returningVisitorConsent.name,
  );
  await page.reload();

  return { landingUrl, page: await attachSafariTab(device, landingUrl) };
}

export async function dismissCookieNotice(page: Page, screen: Screen): Promise<void> {
  const accept = screen.getByRole('button', { name: /^disable analytics$/i });

  await accept.tap();
  await page.getByRole('region', { name: 'Cookies and privacy' })
    .waitFor({ state: 'hidden' });
}

export async function nativeSafariPoint(
  page: Page,
  screen: Screen,
  point: { x: number; y: number },
  menuName = 'Open navigation menu',
): Promise<{ x: number; y: number }> {
  // The native web view includes the status bar. Align both coordinate systems
  // using the same visible control.
  const menu = { name: menuName };
  const pageMenu = await page.getByRole('button', menu).boundingBox();
  const nativeMenu = await screen.getByRole('button', menu).boundingBox();

  if (!pageMenu || !nativeMenu) {
    throw new Error('The Safari menu position is missing.');
  }

  const scale = nativeMenu.width / pageMenu.width;

  return {
    x: Math.round(nativeMenu.x + (point.x - pageMenu.x) * scale),
    y: Math.round(nativeMenu.y + (point.y - pageMenu.y) * scale),
  };
}

export async function tapSafariPoint(
  page: Page,
  screen: Screen,
  point: { x: number; y: number },
  menuName = 'Open navigation menu',
): Promise<void> {
  const { x, y } = await nativeSafariPoint(page, screen, point, menuName);

  await screen.tap(x, y);
}

export async function openReturningSafariLanding(
  ...args: Parameters<typeof openSafariLanding>
): Promise<Page> {
  const [device] = args;
  const { landingUrl, page } = await openSafariLanding(...args);

  await page.evaluate(({ name, value }) => {
    localStorage.setItem(name, value);
  }, returningVisitorConsent);
  await page.reload();

  const landingPage = await attachSafariTab(device, landingUrl);

  await landingPage.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });

  return landingPage;
}
