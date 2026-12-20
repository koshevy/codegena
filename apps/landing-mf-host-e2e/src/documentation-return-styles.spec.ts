import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../fixtures';
import { observeLandingDiagnostics, scrollLandingTo } from './landing-journey';

const sharedGolos = {
  faces: [{ status: 'loaded', weight: '400 900' }],
  resources: [
    '/assets/ui-theme/golos-text-variable.woff2',
    '/assets/ui-theme/golos-text.css',
  ],
};

function readGolos(page: Page): Promise<{
  faces: { status: string; weight: string }[];
  resources: string[];
}> {
  return page.evaluate(async () => {
    await document.fonts.ready;

    return {
      faces: [...document.fonts]
        .filter(({ family }) => /^['"]?Golos Text['"]?$/.test(family))
        .map(({ status, weight }) => ({ status, weight })),
      resources: performance.getEntriesByType('resource')
        .map(({ name }) => {
          const { pathname } = new URL(name);

          return pathname;
        })
        .filter((path) => /\/golos-text.*\.(css|woff2)$/.test(path))
        .toSorted(),
    };
  });
}

function readNavigationStyles(navigation: Locator): Promise<Record<string, unknown>> {
  return navigation.evaluate((menu) => {
    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    const controls = [...menu.querySelectorAll<HTMLElement>('a, h2, button')];

    return {
      bodyBackground: body.backgroundColor,
      bodyFont: body.fontFamily,
      controls: controls.map((control) => {
        const style = getComputedStyle(control);

        return {
          color: style.color,
          fontFamily: style.fontFamily,
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          height: control.offsetHeight,
          label: control.textContent,
          lineHeight: style.lineHeight,
          top: control.offsetTop,
          width: control.offsetWidth,
        };
      }),
      menuRows: getComputedStyle(menu).gridTemplateRows,
      rootFontSize: root.fontSize,
    };
  });
}

test('DOCS-23 — returning from Docs preserves landing menu styles @desktop-menu',
  async ({ page }) => {
    const expectNoDiagnostics = observeLandingDiagnostics(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?testingMode=true');
    await scrollLandingTo(page, 120);

    const toggle = page.getByRole('button', { name: 'Open navigation menu' });
    const menu = page.getByRole('region', { name: 'Navigation overlay' });
    const navigation = menu.getByRole('navigation', { name: 'Navigation drawer' });
    const docsLink = navigation.getByRole('link', { name: 'Docs', exact: true });

    await toggle.click();
    await expect(navigation.getByRole('heading', { name: 'Theme', exact: true }))
      .toBeVisible();
    await expect.poll(() => readGolos(page)).toEqual(sharedGolos);

    const styles = await readNavigationStyles(navigation);
    const timeOrigin = await page.evaluate(() => performance.timeOrigin);

    await docsLink.click();
    await expect(page.getByRole('heading', {
      level: 1,
      name: 'Codegena Documentation',
      exact: true,
    })).toBeVisible();

    const sidebar = page.getByRole('navigation', { name: 'Docs sidebar' });

    await sidebar.getByRole('link', { name: 'Why?', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/overview\/why$/);
    await expect.poll(() => readGolos(page)).toEqual({
      faces: sharedGolos.faces,
      resources: ['/docs/assets/ui-theme/golos-text-variable.woff2'],
    });

    await page.getByRole('navigation', { name: 'Main', exact: true })
      .getByRole('link', { name: 'Codegena home', exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === '/');
    expect(await page.evaluate(() => performance.timeOrigin)).toBeGreaterThan(timeOrigin);

    await scrollLandingTo(page, 120);
    await toggle.click();
    await expect(docsLink).toBeVisible();
    await expect.poll(() => readGolos(page)).toEqual(sharedGolos);

    await expect.poll(() => readNavigationStyles(navigation)).toEqual(styles);
    expectNoDiagnostics();
  });
