import { expect, test } from '@mobilewright/test';

import { attachSafariScreenshot } from './attach-safari-screenshot';
import { openReturningSafariLanding, scrollToFeatureProgress } from './landing-safari';

test('iPhone Safari keeps one code surface including the gutter', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request, 'light');
  const dialogName = 'code example: activity/api-request.ts';

  await scrollToFeatureProgress(page, 0.09);

  const readCodeColors = (scope: string): Promise<string[]> => page.evaluate((root) => {
    const viewport = document.querySelector(`${root} [aria-hidden="false"] pre`);
    const line = viewport?.querySelector('[data-line="2"]');
    const editorBody = viewport?.parentElement;
    const surface = viewport?.closest('[data-peel-surface]');

    if (!line || !editorBody || !surface) {
      throw new Error('The code peel is missing.');
    }

    return [
      getComputedStyle(line, '::before').backgroundColor,
      getComputedStyle(editorBody).backgroundColor,
      getComputedStyle(surface).backgroundColor,
    ];
  }, scope);

  await page.getByRole('region', {
    name: 'Generated code editor for activity/api-request.ts',
  }).waitFor({ state: 'visible' });

  const preview = await readCodeColors('[data-peel-surface]');

  await screen.getByRole('button', {
    name: 'Expand code example activity/api-request.ts',
  }).tap();

  const editor = page.getByRole('dialog', { name: dialogName })
    .getByRole('group', { name: 'Example 2/4: activity/api-request.ts' })
    .getByRole('region');
  const editorSelector = '[role="dialog"] [role="group"][aria-hidden="false"] pre';

  await editor.waitFor({ state: 'visible' });

  const scrollLeft = await page.evaluate((selector) => {
    const viewport = document.querySelector(selector);

    if (!viewport) {
      return 0;
    }

    viewport.scrollLeft = 210;

    return viewport.scrollLeft;
  }, editorSelector);

  expect(scrollLeft, 'The example has scrolled past the line number gutter')
    .toBeGreaterThan(50);

  await testInfo.attach('Code after a horizontal swipe', {
    body: await screen.screenshot(),
    contentType: 'image/png',
  });

  const gutter = await page.evaluate((selector) => {
    const row = document.querySelector(`${selector} [data-line="2"]`);

    if (!row) {
      throw new Error('The expanded example has no line numbers.');
    }

    const bounds = row.getBoundingClientRect();
    const inFront = document.elementFromPoint(8, bounds.top + bounds.height / 2);

    return inFront === row;
  }, editorSelector);

  expect(gutter, 'Code scrolls behind the gutter').toBe(true);
  expect(preview[0], 'The gutter masks the code with an opaque color').toMatch(/^rgb\(/);
  expect(preview).toEqual([preview[0], preview[0], preview[0]]);
  expect(await readCodeColors('[role="dialog"]')).toEqual(preview);
});

interface FirstLineAppearance {
  headerColor: string;
  inlinePadding: string;
  topPadding: number;
}

test('iPhone Safari keeps the code inset and title color when opening a peel', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request, 'light');
  const file = 'inline-object-composition-patterns.ts';
  const expand = screen.getByRole('button', { name: `Expand code example ${file}` });
  const editorLabel = `Generated code editor for ${file}`;

  const readAppearance = (): Promise<FirstLineAppearance> => page.evaluate(() => {
    const panel = document.querySelector('[data-peel-surface]');
    const header = panel?.querySelector('.SlideWindow__header');
    const name = header?.querySelector('.FileDetailsHeader__name');
    const editor = panel?.querySelector('[aria-hidden="false"] pre');
    const firstLine = editor?.querySelector('[data-line="1"]');

    if (!header || !name || !editor || !firstLine) {
      throw new Error('The code peel is missing its title or first line.');
    }

    return {
      headerColor: getComputedStyle(name).color,
      inlinePadding: getComputedStyle(editor).paddingInlineStart,
      topPadding: Math.abs(
        firstLine.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
      ),
    };
  });

  await scrollToFeatureProgress(page, 0.035);
  await page.getByRole('region', { name: editorLabel }).waitFor({ state: 'visible' });
  await expect.poll(async () => {
    const appearance = await readAppearance();

    return appearance.topPadding;
  }).toBeLessThan(1);

  const preview = await readAppearance();

  await attachSafariScreenshot(testInfo, screen, 'Code preview before opening');

  await expand.tap();

  const dialog = page.getByRole('dialog', { name: `code example: ${file}` });

  await dialog.getByRole('region', { name: editorLabel }).waitFor({ state: 'visible' });

  const drawer = await readAppearance();

  expect(drawer.headerColor).toBe(preview.headerColor);
  expect(drawer.inlinePadding).toBe(preview.inlinePadding);
  expect(drawer.topPadding).toBeCloseTo(preview.topPadding, 0);
  await attachSafariScreenshot(testInfo, screen, 'Expanded code with its header');
});

test('iPhone Safari keeps the same tinted header for each peel', async ({
  device,
  request,
  screen,
}, testInfo) => {
  const page = await openReturningSafariLanding(device, request, 'light');
  const tree = 'oas3-onepassword-connect.json';
  const file = 'items/update-subset-attributes/index.ts';
  const readHeader = (): Promise<string[]> => page.evaluate(() => {
    const header = document.querySelector(
      ':is(.SlideWindow__header, .TerminalImitator__header)',
    );

    if (!header) {
      throw new Error('The peel header is missing.');
    }

    const style = getComputedStyle(header);

    return [style.backgroundColor, style.backgroundImage, style.borderBottomWidth];
  });

  await scrollToFeatureProgress(page, 0.55);
  await page.getByRole('button', { name: `Expand foldering example ${tree}` })
    .waitFor({ state: 'visible' });

  const treeHeader = await readHeader();

  expect(treeHeader[0]).toMatch(/^rgba\(/);
  expect(treeHeader[1]).toContain('linear-gradient');
  expect(treeHeader[2]).toBe('0px');

  await screen.getByRole('button', { name: 'Next foldering example' }).tap();
  await page.getByRole('button', { name: `Expand foldering example ${file}` })
    .waitFor({ state: 'visible' });

  expect(await readHeader()).toEqual(treeHeader);

  for (const [progress, name] of [
    [0.61, `foldering example ${file}`],
    [0.55, `foldering example ${tree}`],
    [0.46, 'CLI terminal'],
    [0.09, 'code example activity/api-request.ts'],
  ] as const) {
    await scrollToFeatureProgress(page, progress);

    const expand = page.getByRole('button', { name: `Expand ${name}`, exact: true });

    await expand.waitFor({ state: 'visible' });
    expect(await readHeader()).toEqual(treeHeader);
    await expand.click();

    const drawer = page.getByRole('dialog');
    const collapse = drawer.getByRole('button', {
      name: `Collapse ${name}`,
      exact: true,
    });

    await collapse.waitFor({ state: 'visible' });

    expect(await readHeader()).toEqual(treeHeader);
    await attachSafariScreenshot(testInfo, screen, name);
    await collapse.click();
    await drawer.waitFor({ state: 'hidden' });
  }
});
