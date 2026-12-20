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

export async function openSafariLanding(
  device: Device,
  request: { get: (url: string) => Promise<Pick<Response, 'text'>> },
  theme: 'dark' | 'light' = 'dark',
): Promise<{ landingUrl: string; page: Page }> {
  const landingUrl = `${landingOrigin}/?safariE2e=${randomUUID()}`;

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

  await device.openUrl(landingUrl);

  const page = await attachSafariTab(device, landingUrl);
  const needsReload = await page.evaluate((mode) => {
    const key = 'codegena:landing:theme';
    const previousMode = localStorage.getItem(key);

    localStorage.setItem(key, mode);

    return previousMode !== mode;
  }, theme);

  if (needsReload) {
    await page.reload();

    return { landingUrl, page: await attachSafariTab(device, landingUrl) };
  }

  return { landingUrl, page };
}

export async function openFreshSafariLanding(
  ...args: Parameters<typeof openSafariLanding>
): ReturnType<typeof openSafariLanding> {
  const [device] = args;
  const { landingUrl, page } = await openSafariLanding(...args);

  // The simulator persists the origin's decisions and may reuse the active tab.
  await page.evaluate(() => {
    localStorage.removeItem('codegena:cookie-consent');
  });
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

  await page.evaluate(() => {
    localStorage.setItem('codegena:cookie-consent', 'disableAnalytics');
  });
  await page.reload();

  const landingPage = await attachSafariTab(device, landingUrl);

  await landingPage.getByRole('progressbar', { name: 'Current feature scroll progress' })
    .waitFor({ state: 'attached' });

  return landingPage;
}
