import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

const story = 'codegena-unified-ui-docs-illustration';

test('opens a single illustration without gallery controls', async ({ page }) => {
  await page.goto(getStoryUrl(`${story}--single-image`));

  const open = page.getByRole('button', { name: 'Open in fullscreen: Codegena favicon' });
  const dialog = page.getByRole('dialog', { name: 'Codegena branding' });

  await expect(page.getByText('The full mark used in the browser tab.')).toBeVisible();
  await expect(page.getByRole('group', { name: 'Codegena branding navigation' }))
    .toBeHidden();

  await open.press('Enter');
  await expect(dialog.getByRole('img', { name: 'Codegena favicon' }))
    .toHaveCSS('border-radius', '0px');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test('navigates the gallery inline and in fullscreen', async ({ page }) => {
  await page.goto(getStoryUrl(`${story}--gallery`));

  const detailDescription = 'A closer look at the mark’s stepped edges.';
  const selectDetail = page.getByRole('button', {
    name: 'Show illustration: Codegena favicon detail',
  });

  await page.getByRole('button', {
    name: 'Previous illustration in Codegena branding',
  }).click();
  await expect(selectDetail).toHaveAttribute('aria-current', 'true');
  await expect(page.getByText(detailDescription)).toBeVisible();

  await page.getByRole('button', {
    exact: true,
    name: 'Show illustration: Codegena favicon',
  }).click();
  await page.getByRole('button', {
    name: 'Open in fullscreen: Codegena favicon',
  }).click();

  const dialog = page.getByRole('dialog', { name: 'Codegena branding' });
  const detail = dialog.getByRole('img', { name: 'Codegena favicon detail' });

  await dialog.getByRole('button', {
    name: 'Next illustration in Codegena branding',
  }).click();

  await expect(detail).toHaveCSS('border-radius', '16px');
  await expect.poll(() => detail.evaluate((image: HTMLImageElement) => (
    Math.abs(image.clientWidth / image.clientHeight
      - image.naturalWidth / image.naturalHeight)
  ))).toBeLessThan(0.01);
  await expect(dialog.getByText(detailDescription)).toBeVisible();

  const close = dialog.getByRole('button', {
    name: 'Close Codegena branding fullscreen',
  });
  const textColor = await dialog.evaluate((paper) => getComputedStyle(paper).color);

  await expect(close).toHaveCSS('color', textColor);
  await close.hover();
  await page.mouse.down();
  await expect(close.locator('.MuiTouchRipple-child').last())
    .toHaveCSS('background-color', textColor);
  await page.mouse.move(0, 0);
  await expect(close.locator('.MuiTouchRipple-childLeaving').last())
    .toHaveCSS('background-color', textColor);
  await page.mouse.up();

  await close.click();
  await expect(dialog).toBeHidden();
  await expect(selectDetail).toHaveAttribute('aria-current', 'true');
});
