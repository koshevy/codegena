import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';

import { openReturningSafariLanding, tapSafariPoint } from './landing-safari';
import {
  captureSafariFrame,
  encodeSafariFrame,
  tapHeroPlayground,
} from './safari-native-surface';

type SafariFrame = Awaited<ReturnType<typeof captureSafariFrame>>;

interface ScreenRegion {
  height: number;
  width: number;
  x: number;
  y: number;
}

function chromeStrip({ bounds }: SafariFrame, bar: 'status' | 'address'): ScreenRegion {
  const { top, height, width } = bounds;

  if (bar === 'status') {
    return { x: 0.55 * width, y: top - 17, width: 0.1 * width, height: 12 };
  }

  return { x: 0.1 * width, y: top + height + 3, width: 0.7 * width, height: 12 };
}

async function tapButton(page: Page, screen: Screen, name: string): Promise<void> {
  const button = page.getByRole('button', { name, exact: true });

  await button.waitFor({ state: 'visible' });

  const bounds = await button.boundingBox();

  if (!bounds) {
    throw new Error(`The ${name} button has no tap target.`);
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

function paintedContent(
  page: Page,
  frame: SafariFrame,
  region: ScreenRegion,
  contrast = 32,
): Promise<number> {
  const screenshot = encodeSafariFrame(frame);

  return page.evaluate(async ({ image, screenWidth, area, minimumContrast }) => {
    const screenshotImage = new Image();

    screenshotImage.src = `data:image/png;base64,${image}`;
    await screenshotImage.decode();

    const canvas = document.createElement('canvas');
    const paint = canvas.getContext('2d');

    if (!paint) {
      throw new Error('Cannot read the Safari screenshot.');
    }

    const scale = screenshotImage.naturalWidth / screenWidth;
    const left = Math.round(area.x * scale);
    const top = Math.round(area.y * scale);
    const width = Math.round(area.width * scale);
    const height = Math.round(area.height * scale);
    const step = Math.round(2.5 * scale);

    canvas.width = width;
    canvas.height = height;
    paint.drawImage(screenshotImage, -left, -top);

    const { data } = paint.getImageData(0, 0, width, height);
    let content = 0;

    // Flat tint and soft gradients have little contrast over a few pixels.
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width - step; x += 1) {
        const first = 4 * (y * width + x);
        const next = first + 4 * step;
        const red = Math.abs(data[first] - data[next]);
        const green = Math.abs(data[first + 1] - data[next + 1]);
        const blue = Math.abs(data[first + 2] - data[next + 2]);

        if (Math.max(red, green, blue) >= minimumContrast) {
          content += 1;
        }
      }
    }

    return content / (height * (width - step));
  }, {
    image: screenshot,
    screenWidth: frame.bounds.width,
    area: region,
    minimumContrast: contrast,
  });
}

test('Safari paints the Playground files and code behind its address bar', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);
  const playground = page.getByRole('main', { name: 'Specification playground' });

  await tapHeroPlayground(page, screen);
  await playground.getByRole('group', { name: 'Playground panel', exact: true })
    .waitFor({ state: 'visible', timeout: 45_000 });

  async function checkAddressBar(label: string): Promise<void> {
    const frame = await captureSafariFrame(page, screen);

    await info.attach(label, { body: frame.body, contentType: 'image/png' });

    const content = await paintedContent(page, frame, chromeStrip(frame, 'address'));

    expect.soft(content, label).toBeGreaterThan(0.001);
  }

  await tapButton(page, screen, 'JSON Schema');
  await playground.getByRole('textbox', { name: 'Source schema code editor' })
    .waitFor({ state: 'visible' });
  await expect.poll(() => page.evaluate(() => (
    document.querySelectorAll('.Playground__source .view-line span[class^="mtk"]').length
  ))).toBeGreaterThan(25);
  await checkAddressBar('JSON lines continue behind Safari’s address bar');

  await tapButton(page, screen, 'Open navigation menu');

  const menu = page.getByRole('region', { name: 'Navigation overlay' });

  await menu.getByRole('link', { name: 'Return to landing', exact: true })
    .waitFor({ state: 'visible' });

  const drawer = await captureSafariFrame(page, screen, 'Close navigation menu');
  const drawerInk = await paintedContent(page, drawer, chromeStrip(drawer, 'address'));

  await info.attach('Playground menu fills the address bar area with its own color', {
    body: drawer.body, contentType: 'image/png',
  });
  expect.soft(drawerInk).toBeLessThan(0.001);
  await screen.getByRole('button', { name: /^Close navigation menu$/ }).tap();
  await menu.waitFor({ state: 'hidden' });

  await tapButton(page, screen, 'TypeScript');
  await tapButton(page, screen, 'Show all');

  const warning = playground.getByRole('button', {
    name: 'Scroll to warnings in generated file details', exact: true,
  });

  await warning.waitFor({ state: 'visible' });
  await playground.getByRole('region', { name: /^Generated code editor for / }).first()
    .waitFor({ state: 'visible', timeout: 15_000 });
  await screen.swipe('up', { distance: 94, duration: 450, startX: 397, startY: 680 });

  const warningBottom = await page.evaluate(() => {
    const control = document.querySelector('button[aria-label^="Scroll to warnings"]');
    const viewport = window.visualViewport;

    return control && viewport
      ? control.getBoundingClientRect().bottom - viewport.offsetTop - viewport.height
      : Infinity;
  });

  expect.soft(warningBottom).toBeCloseTo(0, 0);
  await checkAddressBar('TypeScript content continues below the Has warnings button');

  await tapButton(page, screen, 'Navigate');
  await tapButton(page, screen, 'List');
  await tapButton(page, screen, 'By filename');

  for (const folder of ['_common', 'activity', 'files', 'health', 'items']) {
    await tapButton(page, screen, `Expand ./${folder}`);
  }

  const tree = playground.getByRole('tree', { name: 'Generated files', exact: true });

  await expect.poll(() => tree.getByRole('treeitem').count()).toBeGreaterThan(20);
  await screen.swipe('up', { distance: 140, duration: 500, startX: 235, startY: 680 });
  await checkAddressBar('Expanded file rows continue behind Safari’s address bar');

  await tapButton(page, screen, 'Graph');

  const credit = playground.getByRole('link', {
    name: 'React Flow attribution', exact: true,
  });

  await credit.waitFor({ state: 'visible' });

  const graph = await captureSafariFrame(page, screen);
  const screenHeight = await page.evaluate(() => window.screen.height);
  const { width } = graph.bounds;
  const creditRegion = {
    x: 0.42 * width, y: screenHeight - 24, width: 0.16 * width, height: 16,
  };
  const creditInk = await paintedContent(page, graph, creditRegion, 8);

  await info.attach('Graph attribution visible below Safari’s address bar', {
    body: graph.body, contentType: 'image/png',
  });
  expect(creditInk).toBeGreaterThan(0.001);
});

test('Safari paints the departing hero prompt behind its status bar', async ({
  device, request, screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);

  await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }));
  await page.getByRole('textbox', { name: 'Prompt to copy into your AI assistant' })
    .waitFor({ state: 'visible' });
  await page.evaluate(() => {
    const prompt = document.querySelector('.Prompt__input textarea');
    const stage = document.querySelector('.Hero__stage');
    const hero = document.querySelector('[aria-label="Welcome"]');

    if (!prompt || !stage || !hero) {
      throw new Error('Cannot align the hero prompt.');
    }

    const stageHeight = stage.getBoundingClientRect().height;
    const stageEnd = hero.getBoundingClientRect().bottom - stageHeight;
    const top = window.scrollY + stageEnd + prompt.getBoundingClientRect().top + 35;

    window.scrollTo({ top, behavior: 'instant' });
  });
  await expect.poll(() => page.evaluate(() => (
    document.querySelector('.Prompt__input textarea')?.getBoundingClientRect().top ?? 0
  ))).toBeLessThan(-30);
  await expect.poll(async () => {
    const sample = await captureSafariFrame(page, screen);

    return paintedContent(page, sample, chromeStrip(sample, 'status'));
  }, { timeout: 2_500 }).toBeGreaterThan(0.001);

  const frame = await captureSafariFrame(page, screen);

  await info.attach('Hero prompt beneath the native status bar', {
    body: frame.body, contentType: 'image/png',
  });
});
