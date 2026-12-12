import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test('toolbar groups keep the selected surface steady on hover', async ({ page }) => {
  const story = 'codegena-unified-ui-panels-panel-header-toolbar--graph-selected';

  await page.goto(getStoryUrl(story));

  const toolbar = page.getByRole('group', { name: 'Generated output view' });
  const graph = toolbar.getByRole('button', { name: 'Graph' });

  await expect(toolbar).toHaveCSS('border-top-width', '0px');
  await expect(toolbar).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(graph).toHaveAttribute('aria-pressed', 'true');
  await expect(graph).toHaveCSS('border-top-width', '0px');
  await expect(graph).toHaveCSS('height', '34px');
  await expect(toolbar.getByRole('button', { name: 'List' })).toHaveCSS('height', '34px');

  const foreground = await graph.evaluate((button) => getComputedStyle(button).color);

  const list = toolbar.getByRole('button', { name: 'List' });

  await expect(list).toHaveCSS('color', foreground);
  await expect(graph).toHaveCSS('box-shadow', /0\.5px 0\.5px 2px 0px/);
  await expect(list).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  const selectedBackground = await graph.evaluate((button) => (
    getComputedStyle(button).backgroundColor
  ));

  await graph.hover();
  await expect(graph).toHaveCSS('background-color', selectedBackground);
  await expect(graph).toHaveCSS('box-shadow', /0\.5px 0\.5px 2px 0px/);
  await list.hover();
  await expect(list).toHaveCSS('background-color', /, 0\.7\)$/);
  await expect(list).toHaveCSS('box-shadow', 'none');
});
