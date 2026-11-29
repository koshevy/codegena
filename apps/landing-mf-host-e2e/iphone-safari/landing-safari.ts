import { expect } from '@mobilewright/test';
import { type Device, Page } from 'mobilewright';
import { randomUUID } from 'node:crypto';

const landingOrigin = 'http://127.0.0.1:8104';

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
  }, progress);
}

export async function openSafariLanding(
  device: Device,
  request: { get: (url: string) => Promise<Pick<Response, 'text'>> },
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

  return { landingUrl, page: await attachSafariTab(device, landingUrl) };
}
