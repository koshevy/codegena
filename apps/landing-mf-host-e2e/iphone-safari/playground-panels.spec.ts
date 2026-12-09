import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import {
  openReturningSafariLanding,
  scrollToFeatureProgress,
  tapSafariPoint,
} from './landing-safari';

const onePassword = '1Password small API set (67 declarations)';

async function tapControl(
  page: Page,
  screen: Screen,
  control: ReturnType<Page['getByRole']>,
): Promise<void> {
  await control.waitFor({ state: 'visible' });

  const bounds = await control.boundingBox();

  if (!bounds) {
    throw new Error('The Playground control is outside the viewport.');
  }

  await tapSafariPoint(page, screen, {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

test('iPhone Safari switches between the three Playground panels', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request);

  await scrollToFeatureProgress(page, 16 / 17);
  await screen.getByRole('button', { name: onePassword }).tap();

  const playground = page.getByRole('main', { name: 'Specification playground' });
  const switcher = playground.getByRole('group', { name: 'Playground panel' });
  const navigate = switcher.getByRole('button', { name: 'Navigate', exact: true });
  const schema = switcher.getByRole('button', { name: 'JSON Schema', exact: true });
  const typeScript = switcher.getByRole('button', { name: 'TypeScript', exact: true });
  const list = playground.getByRole('button', { name: 'List', exact: true });
  const source = playground.getByRole('textbox', { name: 'Source schema code editor' });
  const details = playground.getByRole('region', { name: 'Generated file details' });

  await switcher.waitFor({ state: 'visible' });
  expect(await playground.getByRole('img', { name: 'Codegena', exact: true }).count())
    .toBe(0);
  await expect.poll(() => navigate.getAttribute('aria-pressed')).toBe('true');
  await expect.poll(() => schema.getAttribute('aria-pressed')).toBe('false');
  await expect.poll(() => typeScript.getAttribute('aria-pressed')).toBe('false');

  const header = await page.evaluate(() => {
    const group = document.querySelector('[aria-label="Playground panel"]');

    if (!group) {
      throw new Error('The Playground switcher is missing.');
    }

    const buttons = [...group.querySelectorAll('button')];

    return {
      border: getComputedStyle(group).borderTopWidth,
      buttons: buttons.map((button) => {
        const { width, height, borderTopWidth } = getComputedStyle(button);

        return `${width} × ${height} / ${borderTopWidth}`;
      }),
      colors: buttons.map((button) => {
        const icon = button.querySelector('svg');

        return icon ? getComputedStyle(icon).color : null;
      }),
    };
  });

  expect(header.border).toBe('0px');

  const buttonSize = '34px × 34px / 0px';

  expect(header.buttons).toEqual([buttonSize, buttonSize, buttonSize]);
  expect(header.colors).not.toContain(null);

  const iconColors = new Set(header.colors);

  expect(iconColors.size).toBe(1);

  const tree = playground.getByRole('tree', { name: 'Generated files' });
  const file = tree
    .locator('[role="treeitem"][data-node-id="_common/error-response.ts"]');

  await tapControl(page, screen, list);
  await tapControl(page, screen, playground.getByRole('button', { name: 'By filename' }));

  const expandCommon = tree.getByRole('button', { name: /^Expand \.\/_common$/ });
  const selectedFile = file.locator(':scope > .MuiTreeItem-content.Mui-selected');

  await tapControl(page, screen, expandCommon);
  await tapControl(page, screen, file.getByText('error-response.ts', { exact: true }));
  await selectedFile.waitFor({ state: 'visible' });

  await tapControl(page, screen, schema);
  await expect.poll(() => schema.getAttribute('aria-pressed')).toBe('true');
  await expect.poll(() => navigate.getAttribute('aria-pressed')).toBe('false');
  await source.waitFor({ state: 'visible' });
  expect(await playground.getByRole('button', { name: 'Hide source schema' }).count())
    .toBe(0);
  await list.waitFor({ state: 'hidden' });
  await details.waitFor({ state: 'hidden' });

  await expect.poll(() => page.evaluate(() => {
    const panel = document.querySelector('.Playground__source');
    const editor = panel?.querySelector('.monaco-editor');
    const viewport = window.visualViewport;

    if (!panel || !editor || !viewport) {
      return false;
    }

    const panelBottom = panel.getBoundingClientRect().bottom;
    const editorBottom = editor.getBoundingClientRect().bottom;

    return getComputedStyle(panel).paddingBottom === '0px'
      && Math.abs(panelBottom - editorBottom) <= 1
      && editorBottom > viewport.offsetTop + viewport.height;
  })).toBe(true);

  await testInfo.attach('iPhone Safari full-height source editor', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      if (!document.querySelector('[role="tooltip"]')) {
        return;
      }

      document.documentElement.dataset['playgroundTooltipOpened'] = 'true';
      observer.disconnect();
    });

    observer.observe(document.body, { childList: true, subtree: true });
  });
  await screen.getByRole('button', { name: /^Copy whole schema$/ })
    .longPress({ duration: 1000 });

  const tooltipOpened = await page.evaluate(() => (
    document.documentElement.dataset['playgroundTooltipOpened'] === 'true'
  ));

  expect(tooltipOpened).toBe(false);

  const dismiss = screen.getByRole('button', { name: /^Dismiss notification$/ });

  await dismiss.waitFor({ state: 'visible' });
  await attachSafariScreenshot(testInfo, screen, 'Schema copy notification');
  await dismiss.tap();
  await tapControl(page, screen, typeScript);
  await expect.poll(() => typeScript.getAttribute('aria-pressed')).toBe('true');
  await expect.poll(() => schema.getAttribute('aria-pressed')).toBe('false');

  const showSelected = playground.getByRole('button', { name: 'Show selected' });

  await tapControl(page, screen, showSelected);
  await details.getByText(/^(\.\/)?_common\/error-response\.ts$/)
    .waitFor({ state: 'visible' });
  await source.waitFor({ state: 'hidden' });
  await list.waitFor({ state: 'hidden' });

  await testInfo.attach('iPhone Safari Playground panel switcher', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  await tapControl(page, screen, playground.getByRole('button', { name: 'Show all' }));
  await expect.poll(() => page.evaluate(() => {
    const scroller = document.querySelector('.GeneratedFileDetails__root');
    const container = scroller?.parentElement;
    const warning = container?.querySelector('button[aria-label^="Scroll to warnings"]');
    const viewport = window.visualViewport;

    if (!scroller || !container || !warning || !viewport) {
      return false;
    }

    const overlay = getComputedStyle(container, '::after');
    const overlayHeight = Number(overlay.blockSize.replace('px', ''));
    const listBottom = scroller.getBoundingClientRect().bottom;
    const buttonBottom = warning.getBoundingClientRect().bottom;
    const overlayTop = container.getBoundingClientRect().bottom - overlayHeight;

    return overlayHeight > 0
      && listBottom > viewport.offsetTop + viewport.height
      && Math.abs(listBottom - container.getBoundingClientRect().bottom) <= 1
      && Math.abs(buttonBottom - overlayTop) <= 1
      && getComputedStyle(scroller, '::after').blockSize === overlay.blockSize
      && overlay.backgroundColor.endsWith(', 0.6)')
      && overlay.pointerEvents === 'none';
  })).toBe(true);
  await tapControl(page, screen, showSelected);

  await tapControl(page, screen, navigate);
  await expect.poll(() => list.getAttribute('aria-pressed')).toBe('true');
  await expect.poll(() => typeScript.getAttribute('aria-pressed')).toBe('false');
  await selectedFile.waitFor({ state: 'visible' });
  await tree.getByRole('button', { name: 'Collapse ./_common', exact: true })
    .waitFor({ state: 'visible' });
  await details.waitFor({ state: 'hidden' });

  await tapControl(page, screen, typeScript);

  const revealSource = details.getByRole('button', {
    name: 'Reveal ErrorResponse in source schema',
  });

  await tapControl(page, screen, revealSource);
  await expect.poll(() => schema.getAttribute('aria-pressed')).toBe('true');
  await source.waitFor({ state: 'visible' });
  await details.waitFor({ state: 'hidden' });
  await attachSafariScreenshot(testInfo, screen, 'Schema after revealing ErrorResponse');
});

test('iPhone Safari keeps the Playground loading controls above its toolbar', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request);

  await page.evaluate(() => {
    const fetchNormally = window.fetch.bind(window);
    const waitForConversion = new Promise<void>((resolve) => {
      window.addEventListener('release-test-conversion', () => resolve(), { once: true });
    });

    const fetchWhenReady: typeof window.fetch = async (input, init) => {
      if (input === '/api/specification' && init?.method === 'POST') {
        await waitForConversion;
      }

      return fetchNormally(input, init);
    };

    Object.defineProperty(window, 'fetch', {
      configurable: true,
      value: fetchWhenReady,
      writable: true,
    });
  });

  try {
    await scrollToFeatureProgress(page, 16 / 17);
    await screen.getByRole('button', { name: onePassword }).tap();
    await page.getByRole('status', { name: 'Specification is converting' })
      .waitFor({ state: 'visible' });
    await expect.poll(() => page.evaluate(() => {
      const placeholder = document.querySelector('[data-playground-pending="true"]');
      const cancel = placeholder?.querySelector('button');
      const viewport = window.visualViewport;

      if (!placeholder || !cancel || !viewport) {
        return false;
      }

      const viewportBottom = viewport.offsetTop + viewport.height;
      const placeholderBottom = placeholder.getBoundingClientRect().bottom;
      const { paddingBottom } = getComputedStyle(placeholder);
      const padding = Number(paddingBottom.replace('px', ''));

      return placeholderBottom > viewportBottom
        && padding >= 64
        && cancel.getBoundingClientRect().bottom < viewportBottom;
    })).toBe(true);
    await testInfo.attach('iPhone Safari Playground loading screen', {
      body: await screen.screenshot(),
      contentType: 'image/png',
    });
  }
  finally {
    await page.evaluate(() => {
      window.dispatchEvent(new Event('release-test-conversion'));
    });
  }

  await page.getByRole('main', { name: 'Specification playground' })
    .waitFor({ state: 'visible' });
});

test('iPhone Safari fills Generated file details with one warning-free file', async ({
  device,
  request,
  screen,
}, info) => {
  const page = await openReturningSafariLanding(device, request);

  await scrollToFeatureProgress(page, 16 / 17);
  await screen.getByRole('button', { name: onePassword }).tap();

  const tree = page.getByRole('tree', { name: 'Generated files' });
  const list = page.getByRole('button', { name: 'List', exact: true });
  const file = tree.getByRole('treeitem', { name: /(?:^|\s)item\.ts(?:\s|$)/ });
  const details = page.getByRole('region', { name: 'Generated file details' });
  const items = tree.getByRole('button', { name: 'Expand ./items', exact: true });
  const common = tree.getByRole('button', {
    name: 'Expand ./items/_common',
    exact: true,
  });
  const typeScript = page.getByRole('button', { name: 'TypeScript', exact: true });

  await tapControl(page, screen, list);
  await tapControl(page, screen, page.getByRole('button', { name: 'By filename' }));
  await tapControl(page, screen, items);
  await tapControl(page, screen, common);
  await tapControl(page, screen, file);
  await tapControl(page, screen, typeScript);
  await tapControl(page, screen, page.getByRole('button', { name: 'Show selected' }));

  const editor = details.getByRole('region', {
    name: 'Generated code editor for items/_common/item.ts',
  });

  await expect.poll(() => editor.getAttribute('aria-busy')).toBe('false');

  await expect.poll(() => page.evaluate(() => {
    const region = document.querySelector(
      '[role="region"][aria-label="Generated file details"]',
    );
    const descriptionId = region?.getAttribute('aria-describedby');
    const card = region?.firstElementChild;
    const monaco = card?.querySelector('.monaco-editor');

    if (!region || !card || !monaco || !descriptionId) {
      return false;
    }

    const description = document.getElementById(descriptionId)?.textContent?.trim();
    const bounds = region.getBoundingClientRect();
    const cardBounds = card.getBoundingClientRect();
    const styles = getComputedStyle(card);

    return description === 'Single selected file'
      && styles.borderTopWidth === '0px'
      && styles.borderRadius === '0px'
      && styles.padding === '0px'
      && getComputedStyle(region).overflowY === 'hidden'
      && region.scrollHeight === region.clientHeight
      && cardBounds.top === bounds.top
      && cardBounds.left === bounds.left
      && cardBounds.right === bounds.right
      && cardBounds.bottom === bounds.bottom
      && monaco.getBoundingClientRect().bottom === bounds.bottom;
  })).toBe(true);

  await attachSafariScreenshot(info, screen, 'Full-height selected file');

  await screen.swipe('up', { distance: 365, duration: 590, startX: 175, startY: 645 });
  await expect.poll(() => page.evaluate(() => {
    const region = document.querySelector(
      '[role="region"][aria-label="Generated file details"]',
    );
    const viewport = window.visualViewport;
    const monaco = region?.querySelector('.monaco-editor');
    const lastProperty = [...(monaco?.querySelectorAll('.view-line') ?? [])]
      .find((line) => line.textContent?.includes('lastEditedBy'));

    if (!region || !viewport || !monaco || !lastProperty) {
      return false;
    }

    const { bottom, top } = lastProperty.getBoundingClientRect();

    const editorTop = monaco.getBoundingClientRect().top;

    return region.scrollTop === 0 && top >= Math.max(editorTop, viewport.offsetTop)
      && bottom <= viewport.offsetTop + viewport.height;
  })).toBe(true);
});
