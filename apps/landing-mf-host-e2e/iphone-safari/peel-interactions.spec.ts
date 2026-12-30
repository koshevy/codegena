import { expect, test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import assert from 'node:assert/strict';
import { expect as playwrightExpect } from 'playwright/test';

import {
  openReturningSafariLanding,
  scrollToFeatureProgress,
  tapSafariPoint,
} from './landing-safari';
import { withScreenShotMasks } from './with-screenshot-masks';

const folderName = 'oas3-onepassword-connect.json';

const jsonExamples = [
  'inline-object-composition-patterns.ts',
  'activity/api-request.ts',
  'first-level.ts',
  'array-min-scalar.ts',
];

interface PeelFrame {
  bottom: number;
  hasSameAppearance: boolean;
  horizontalInset: number;
  headerScaleError: number;
  lineScaleError: number;
  previewGap: number;
  top: number;
}

interface PeelAnimation {
  didFadeBackdrop: boolean;
  frames: PeelFrame[];
}

interface PreviewPoint {
  hit?: string;
  highlight: string;
  isScrollport: boolean;
  ready: boolean;
  x: number;
  y: number;
}

async function tapPreview(
  page: Page,
  screen: Screen,
  horizontal: number,
  vertical: number,
): Promise<void> {
  function readPoint(): Promise<PreviewPoint | null> {
    return page.evaluate(({ xFraction, yFraction }) => {
      const preview = document.querySelector('[data-peel-preview="true"]');

      const viewport = window.visualViewport;

      if (!preview || !viewport) {
        return null;
      }

      const bounds = preview.getBoundingClientRect();
      const top = Math.max(bounds.top, viewport.offsetTop);

      const bottom = Math.min(bounds.bottom, window.innerHeight,
        viewport.offsetTop + viewport.height) - 12;

      const x = bounds.left + bounds.width * xFraction;
      const y = top + (bottom - top) * yFraction;
      const hit = document.elementFromPoint(x, y);

      return {
        ready: bottom > top && preview.contains(hit),
        hit: hit?.outerHTML.split('>')[0],
        isScrollport: hit?.matches(
          'pre[role="region"], .GeneratedFilesList__root, .TerminalImitator__content',
        ) ?? false,
        highlight: hit
          ? getComputedStyle(hit).getPropertyValue('-webkit-tap-highlight-color')
          : '',
        x,
        y,
      };
    }, { xFraction: horizontal, yFraction: vertical });
  }

  await expect.poll(readPoint).toMatchObject({ ready: true, isScrollport: true });

  const previewStyle = await page.evaluate(() => {
    const preview = document.querySelector('[data-peel-surface]');

    if (!preview) {
      throw new Error('The closed peel is missing.');
    }

    const { left, right } = preview.getBoundingClientRect();

    return {
      inset: Math.max(Math.abs(left), Math.abs(window.innerWidth - right)),
      shadow: getComputedStyle(preview).boxShadow,
    };
  });

  expect(previewStyle.inset, 'The closed preview touches both sides of the screen')
    .toBeLessThan(1);
  expect(previewStyle.shadow, 'The closed preview has a visible shadow')
    .not.toBe('none');

  const point = await readPoint();

  if (!point?.ready) {
    throw new Error('The closed peel is no longer in the Safari viewport.');
  }

  expect(point, `The preview tap target is ${JSON.stringify(point)}`)
    .toMatchObject({ isScrollport: true, highlight: 'rgba(0, 0, 0, 0)' });
  await page.evaluate(() => {
    const preview = document.querySelector('[data-peel-preview="true"]');

    delete document.body.dataset['closedPeelFocused'];

    preview?.addEventListener('focusin', ({ target }) => {
      if (preview.matches('[data-peel-preview="true"]')) {
        document.body.dataset['closedPeelFocused'] = target instanceof Element
          ? target.outerHTML.split('>')[0]
          : 'unknown';
      }
    }, { once: true });
  });

  await tapSafariPoint(page, screen, point);
}

async function recordPeelFrames(
  page: Page,
  direction: 'opening' | 'closing',
): Promise<void> {
  await page.evaluate((phase) => {
    const { dataset } = document.body;
    const frames: PeelFrame[] = [];
    const deadline = performance.now() + 4000;

    const surfaceSelector = '[data-peel-surface]';

    function readAppearance(scope: ParentNode): string {
      const surface = scope.querySelector(surfaceSelector);
      const elements = [
        surface,
        surface?.firstElementChild,
        surface?.lastElementChild,
        surface?.querySelector('.TerminalImitator__content'),
      ];

      return elements.map((element) => {
        if (!element) {
          return '';
        }

        const style = getComputedStyle(element);

        return [
          style.backgroundColor,
          style.backgroundImage,
          style.backdropFilter,
          style.borderLeft,
          style.borderRight,
          style.borderTop,
          style.getPropertyValue('--code-editor-background'),
        ].join('|');
      }).join(',');
    }

    const anchor = document.querySelector('[data-peel-preview-anchor]');

    if (!anchor) {
      throw new Error('The peel preview has no animation anchor.');
    }

    const originalAppearance = readAppearance(document);

    let didFadeBackdrop = false;

    function recordBackdropFade({ propertyName, target }: TransitionEvent): void {
      if (propertyName === 'opacity'
        && target instanceof Element
        && target.matches('[data-peel-drawer] .MuiBackdrop-root')) {
        didFadeBackdrop = true;
      }
    }

    delete dataset['peelAnimation'];
    document.addEventListener('transitionrun', recordBackdropFade);

    function sample(): void {
      const drawer = document.querySelector('[role="dialog"].MuiDrawer-paper');
      const backdrop = drawer?.closest('.MuiModal-root')
        ?.querySelector('.MuiBackdrop-root');

      const header = drawer?.querySelector<HTMLElement>(
        '.SlideWindow__header, .TerminalImitator__header',
      );

      const line = drawer?.querySelector<HTMLElement>(
        '[aria-hidden="false"] [data-line]',
      );

      const viewport = window.visualViewport;
      const viewportBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? 0);
      const bounds = drawer?.getBoundingClientRect();
      const opacity = backdrop ? Number(getComputedStyle(backdrop).opacity) : 0;

      const isVisible = drawer && bounds && bounds.top < viewportBottom
        && getComputedStyle(drawer).visibility === 'visible';

      if (isVisible && bounds && header) {
        frames.push({
          bottom: bounds.bottom - viewportBottom,
          hasSameAppearance: readAppearance(drawer) === originalAppearance,
          horizontalInset: Math.max(
            Math.abs(bounds.left),
            Math.abs(window.innerWidth - bounds.right),
          ),
          headerScaleError: Math.abs(
            header.getBoundingClientRect().height - header.offsetHeight,
          ),
          lineScaleError: line
            ? Math.abs(line.getBoundingClientRect().height - line.offsetHeight)
            : 0,
          previewGap: (anchor?.getBoundingClientRect().top ?? 0) - bounds.top,
          top: bounds.top,
        });
      }

      const hasSettled = phase === 'opening'
        ? isVisible && opacity === 1
        : !isVisible;

      if (performance.now() >= deadline || (hasSettled && frames.length > 0)) {
        document.removeEventListener('transitionrun', recordBackdropFade);

        const animation: PeelAnimation = { didFadeBackdrop, frames };

        dataset['peelAnimation'] = JSON.stringify(animation);
      }
      else {
        requestAnimationFrame(sample);
      }
    }

    requestAnimationFrame(sample);
  }, direction);
}

async function checkPeelFrames(
  page: Page,
  direction: 'opening' | 'closing',
): Promise<void> {
  const readAnimation = (): Promise<PeelAnimation | null> => page.evaluate(() => (
    JSON.parse(document.body.dataset['peelAnimation'] ?? 'null') as PeelAnimation | null
  ));

  await expect.poll(readAnimation, { message: `The ${direction} animation is recorded` })
    .not.toBeNull();

  const animation = await readAnimation();

  if (!animation) {
    throw new Error('The peel animation was not recorded.');
  }

  const { didFadeBackdrop, frames } = animation;
  const first = frames[0];
  const last = frames.at(-1);

  if (!first || !last) {
    throw new Error(`The ${direction} drawer was never visible during the recording.`);
  }

  const travel = direction === 'opening' ? first.top - last.top : last.top - first.top;

  expect(travel, 'The drawer travels from its starting position').toBeGreaterThan(12);

  const minTop = Math.min(first.top, last.top);
  const maxTop = Math.max(first.top, last.top);

  expect(frames.some(({ top }) => top > minTop + 4 && top < maxTop - 4),
    'The drawer moves through intermediate positions').toBe(true);
  expect(didFadeBackdrop, 'The backdrop runs an opacity transition').toBe(true);
  expect(frames.every(({ hasSameAppearance }) => hasSameAppearance),
    'The preview and drawer keep the same background and border').toBe(true);
  expect(Math.max(...frames.map(({ horizontalInset }) => horizontalInset)),
    'The drawer stays flush with both sides of the screen').toBeLessThan(1);
  expect(Math.min(...frames.map(({ previewGap }) => previewGap)),
    'The moving drawer covers the preview edge').toBeGreaterThanOrEqual(-1);
  expect(Math.min(...frames.map(({ bottom }) => bottom)),
    'The visible drawer stays behind the toolbar').toBeGreaterThanOrEqual(-1);
  expect(Math.max(...frames.map(({ headerScaleError }) => headerScaleError)))
    .toBeLessThan(1);
  expect(Math.max(...frames.map(({ lineScaleError }) => lineScaleError))).toBeLessThan(1);

  const focused = await page.evaluate(() => document.body.dataset['closedPeelFocused']);

  expect(Boolean(focused), `Closed preview focus target: ${focused ?? '(none)'}`)
    .toBe(false);
}

async function checkCodeStartsUnderHeader(page: Page): Promise<void> {
  const firstLine = await page.evaluate(() => {
    const drawer = document.querySelector('[role="dialog"]');
    const header = drawer?.querySelector('.SlideWindow__header');

    const row = drawer?.querySelector<HTMLElement>(
      '[aria-hidden="false"] pre [data-line="1"]',
    );

    if (!header || !row) {
      throw new Error('The open peel has no header or first code line.');
    }

    return {
      padding: Math.abs(
        row.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
      ),
      hasHighlight: row.dataset['active'] === 'true',
    };
  });

  expect(firstLine.padding).toBeLessThan(1);
  expect(firstLine.hasHighlight).toBe(false);
}

test.use({ video: 'on' });

test('iPhone Safari keeps edge swipes in expanded code and restores menu swipes', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);
  const file = 'activity/api-request.ts';
  const { width } = await device.screenSize();

  await scrollToFeatureProgress(page, 0.09);

  const expand = screen.getByRole('button', { name: `Expand code example ${file}` });
  const collapse = screen.getByRole('button', { name: `Collapse code example ${file}` });

  await expand.tap();

  const drawer = page.getByRole('dialog', { name: `code example: ${file}` });
  const navigation = page.getByRole('navigation', { name: 'Navigation drawer' });

  await drawer.waitFor({ state: 'visible' });

  const header = await collapse.boundingBox();

  assert(header, 'The expanded peel header is missing.');

  const swipe = { distance: 270, duration: 650, startX: width - 12 };

  await screen.swipe('left', {
    ...swipe,
    startY: Math.round(header.y + header.height + 80),
  });
  await expect.poll(() => navigation.isVisible()).toBe(false);
  await expect.poll(() => drawer.isVisible()).toBe(true);
  await expect.poll(() => page.evaluate(() => {
    const code = document.querySelector('[data-peel-drawer] [aria-hidden="false"] pre');

    return code?.scrollLeft ?? 0;
  })).toBeGreaterThan(0);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'expanded-code-after-edge-swipe.png',
  );
  await collapse.tap();
  await drawer.waitFor({ state: 'hidden' });
  await screen.swipe('left', { ...swipe, startY: 365 });
  await navigation.waitFor({ state: 'visible' });
});

test('iPhone Safari opens all JSON Schema examples with body taps', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);

  await scrollToFeatureProgress(page, 0.035);

  for (const [index, file] of jsonExamples.entries()) {
    await page.getByRole('button', {
      name: `Show code example ${index + 1}: ${file}`,
    }).click();

    await page.getByRole('button', {
      name: `Expand code example ${file}`,
      exact: true,
    }).waitFor({ state: 'visible' });

    await recordPeelFrames(page, 'opening');
    await tapPreview(page, screen, 0.1 + index * 0.29, 0.18 + index * 0.22);

    const dialog = page.getByRole('dialog', { name: `code example: ${file}` });

    const collapse = screen.getByRole('button', {
      name: `Collapse code example ${file}`,
    });

    await expect.poll(() => dialog.count(), {
      message: `The ${file} body tap opens its peel`,
    }).toBe(1);
    await dialog.getByRole('region', { name: `Generated code editor for ${file}` })
      .waitFor({ state: 'visible' });
    await checkPeelFrames(page, 'opening');
    await checkCodeStartsUnderHeader(page);
    playwrightExpect(
      await withScreenShotMasks(await screen.screenshot(), screen, page),
    ).toMatchSnapshot(`json-schema-example-${index + 1}.png`);

    await recordPeelFrames(page, 'closing');
    await collapse.tap();
    await dialog.waitFor({ state: 'hidden' });
    await checkPeelFrames(page, 'closing');

    expect(await dialog.count()).toBe(0);
  }
});

test('iPhone Safari opens terminal and foldering previews with body taps', async ({
  device,
  request,
  screen,
}) => {
  const page = await openReturningSafariLanding(device, request);

  await scrollToFeatureProgress(page, 0.46);
  await page.getByRole('button', { name: 'Expand CLI terminal' })
    .waitFor({ state: 'visible' });
  await recordPeelFrames(page, 'opening');
  await tapPreview(page, screen, 0.88, 0.72);

  const terminal = page.getByRole('dialog', { name: 'CLI terminal output' });

  await terminal.getByRole('region', { name: 'Simulated CLI output' })
    .waitFor({ state: 'visible' });
  await checkPeelFrames(page, 'opening');
  await recordPeelFrames(page, 'closing');
  await screen.getByRole('button', { name: 'Collapse CLI terminal' }).tap();
  await checkPeelFrames(page, 'closing');
  await terminal.waitFor({ state: 'hidden' });

  await scrollToFeatureProgress(page, 0.55);
  await page.getByRole('button', { name: `Expand foldering example ${folderName}` })
    .waitFor({ state: 'visible' });
  await recordPeelFrames(page, 'opening');
  await tapPreview(page, screen, 0.18, 0.35);

  const folder = page.getByRole('dialog', { name: `foldering example: ${folderName}` });

  await folder.getByRole('tree', { name: 'Generated files' })
    .waitFor({ state: 'visible' });
  await checkPeelFrames(page, 'opening');
  await screen.getByRole('button', { name: /^Expand \.\/items$/ }).tap();
  await folder.getByRole('button', { name: 'Collapse ./items', exact: true })
    .waitFor({ state: 'visible' });
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'expanded-items-folder.png',
  );
  await recordPeelFrames(page, 'closing');
  await screen.getByRole('button', { name: `Collapse foldering example ${folderName}` })
    .tap();
  await checkPeelFrames(page, 'closing');
  await folder.waitFor({ state: 'hidden' });

  const file = 'items/update-subset-attributes/index.ts';

  await screen.getByRole('button', { name: 'Next foldering example' }).tap();
  await page.getByRole('button', { name: `Expand foldering example ${file}` })
    .waitFor({ state: 'visible' });
  await recordPeelFrames(page, 'opening');
  await tapPreview(page, screen, 0.82, 0.8);

  const code = page.getByRole('dialog', { name: `foldering example: ${file}` });

  await code.getByRole('region', { name: `Generated code editor for ${file}` })
    .waitFor({ state: 'visible' });
  await checkPeelFrames(page, 'opening');
  await checkCodeStartsUnderHeader(page);
  playwrightExpect(
    await withScreenShotMasks(await screen.screenshot(), screen, page),
  ).toMatchSnapshot(
    'expanded-foldering-file.png',
  );
  await recordPeelFrames(page, 'closing');
  await screen.getByRole('button', { name: `Collapse foldering example ${file}` }).tap();
  await checkPeelFrames(page, 'closing');
  await code.waitFor({ state: 'hidden' });
  expect(await code.count()).toBe(0);
});
