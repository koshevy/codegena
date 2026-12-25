import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test, type Locator } from '@playwright/test';

import { getGraphViewportZoom } from '../get-graph-viewport-zoom';

async function getBounds(locator: Locator): Promise<{
  height: number;
  width: number;
  x: number;
  y: number;
}> {
  const bounds = await locator.boundingBox();

  if (!bounds) {
    throw new Error('The element has no screen position.');
  }

  return bounds;
}

test('hides and restores the source and details columns', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--comprehensive'));

  await expect(page.getByText('Source schema', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Hide source schema' }).click();
  await expect(page.getByText('Source schema', { exact: true })).toBeHidden();

  await page.getByRole('button', { name: 'Show source schema' }).click();
  await expect(page.getByText('Source schema', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Show details' }).click();
  await expect(page.getByText('Generated file details', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Hide details' }).click();
  await expect(page.getByText('Generated file details', { exact: true })).toBeHidden();
});

test('aligns the three panel headers and their controls', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--warning-without-declaration'));
  await expect(page.locator('link[rel="icon"]'))
    .toHaveAttribute('href', './assets/codegena-favicon.svg');

  const attribution = page.getByRole('link', { name: 'React Flow attribution' });
  const attributionBadge = page.locator('.react-flow__attribution');

  await expect(attribution).toHaveCSS('color', 'rgb(88, 138, 213)');
  await expect(attribution).toHaveCSS('border-top-width', '1px');
  await expect(attributionBadge).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(attributionBadge).toHaveCSS('margin', '4px');
  await page.getByRole('button', { name: 'Show details' }).click();

  const sourceHeader = page.getByRole('group', { name: 'Source schema header' });
  const generatedHeader = page.getByRole('group', { name: 'Generated output header' });
  const detailsHeader = page.getByRole('group', {
    name: 'Generated file details header',
  });

  const source = await getBounds(sourceHeader);
  const generated = await getBounds(generatedHeader);
  const details = await getBounds(detailsHeader);

  expect([source.height, details.height]).toEqual([generated.height, generated.height]);
  expect(source.y).toBeCloseTo(generated.y);
  expect(details.y).toBeCloseTo(generated.y);

  const copy = sourceHeader.getByRole('button', { name: 'Copy whole schema' });
  const list = generatedHeader.getByRole('button', { name: 'List' });
  const download = detailsHeader.getByRole('button', { name: 'Download all files' });

  const copyBounds = await getBounds(copy);
  const listBounds = await getBounds(list);
  const downloadBounds = await getBounds(download);

  expect(copyBounds.y + copyBounds.height / 2).toBeCloseTo(source.y + source.height / 2);
  expect(listBounds.y + listBounds.height / 2)
    .toBeCloseTo(generated.y + generated.height / 2);
  expect(downloadBounds.y + downloadBounds.height / 2)
    .toBeCloseTo(details.y + details.height / 2);

  const foreground = await list.evaluate((button) => getComputedStyle(button).color);
  const radius = await list.evaluate((button) => getComputedStyle(button).borderRadius);

  await expect(copy).toHaveCSS('color', foreground);
  await expect(copy).toHaveCSS('border-radius', radius);
  await list.hover();
  await expect(list).toHaveCSS('background-color', /, 0\.7\)$/);

  const hoverColor = await list.evaluate((button) => (
    getComputedStyle(button).backgroundColor
  ));

  await copy.hover();
  await expect(copy).toHaveCSS('background-color', hoverColor);
  await expect(copy).toHaveCSS('box-shadow', 'none');
});

test('restores theme mode and list sorting', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--comprehensive-with-persistence'));

  await page.getByRole('button', { name: 'Appearance preferences' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'System' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.getByRole('menuitemradio', { name: 'Dark' }).click();

  await page.getByRole('button', { name: 'List', exact: true }).click();

  const sortByFilename = page.getByRole('button', { name: 'By filename' });
  const sortBySource = page.getByRole('button', { name: 'By source' });

  await expect(sortByFilename).toHaveAttribute('aria-pressed', 'true');
  await sortBySource.click();
  await expect(sortBySource).toHaveAttribute('aria-pressed', 'true');

  await page.reload();

  await expect(page.getByRole('button', { name: 'List', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(sortBySource).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Appearance preferences' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Dark' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('keeps graph content in place while the source column moves', async ({
  page,
}) => {
  await page.goto(getStoryUrl('codegena-playground--comprehensive'));

  const graph = page.locator('.react-flow');
  const viewport = graph.locator('.react-flow__viewport');
  const node = graph.locator('.react-flow__node[data-id="comprehensive-schema.ts"]');

  await expect(node).toBeVisible();

  const initialBounds = await getBounds(node);
  const initialX = initialBounds.x;
  const initialY = initialBounds.y;
  const initialZoom = await getGraphViewportZoom(viewport);

  const expectSameView = async (): Promise<void> => {
    await expect.poll(async () => {
      const bounds = await getBounds(node);

      return Math.hypot(bounds.x - initialX, bounds.y - initialY);
    }).toBeLessThan(2);
    await expect.poll(() => getGraphViewportZoom(viewport))
      .toBe(initialZoom);
  };

  await page.getByRole('button', { name: 'Hide source schema' }).click();
  await expect(page.getByText('Source schema', { exact: true })).toBeHidden();
  await expectSameView();

  await page.getByRole('button', { name: 'Show source schema' }).click();
  await expect(page.getByText('Source schema', { exact: true })).toBeVisible();
  await expectSameView();

  const separator = page.getByRole('separator', {
    name: 'Resize source and generated panels',
  });
  const separatorBounds = await getBounds(separator);

  const startX = separatorBounds.x + separatorBounds.width / 2;
  const pointerY = separatorBounds.y + separatorBounds.height / 2;

  await page.mouse.move(startX, pointerY);
  await page.mouse.down();
  await page.mouse.move(startX + 60, pointerY, { steps: 4 });
  await expectSameView();
  await page.mouse.move(startX + 120, pointerY, { steps: 4 });
  await page.mouse.up();

  await expect.poll(async () => {
    const bounds = await getBounds(separator);

    return bounds.x;
  }).toBeGreaterThan(separatorBounds.x + 60);
  await expectSameView();
});

test('desktop conversion cycles the branded artwork and advances its message', async ({
  page,
}) => {
  await page.goto(getStoryUrl('codegena-playground-converting-placeholder--light'));

  const conversion = page.getByRole('status', { name: 'Specification is converting' });
  const frames = conversion.locator('svg g');
  const visibleFrame = (): Promise<number> => frames.evaluateAll((items) => (
    items.findIndex((item) => getComputedStyle(item).opacity === '1')
  ));

  await expect(conversion.getByText('Specification conversion has started'))
    .toBeVisible();
  await expect.poll(visibleFrame).toBeGreaterThanOrEqual(0);

  const initialFrame = await visibleFrame();

  await expect.poll(async () => {
    const frame = await visibleFrame();

    return frame >= 0 && frame !== initialFrame;
  }).toBe(true);
  await expect(conversion.getByText('Conversion runs entirely in your browser'))
    .toBeVisible({ timeout: 10_000 });
});

test('dark mobile conversion holds its first glyph with reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(getStoryUrl('codegena-playground-converting-placeholder--dark'));

  const conversion = page.getByRole('status', { name: 'Specification is converting' });
  const first = conversion.locator('svg g').first();
  const second = conversion.locator('svg g').nth(1);

  await expect(first).toHaveCSS('animation-name', 'none');
  await expect(first).toHaveCSS('opacity', '1');
  await expect(second).toHaveCSS('opacity', '0');
  await expect(conversion.getByText('Specification conversion has started'))
    .toBeInViewport();
});
