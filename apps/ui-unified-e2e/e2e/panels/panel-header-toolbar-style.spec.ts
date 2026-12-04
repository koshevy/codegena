import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';

test('toolbar groups use one outline and matching buttons', async ({ page }) => {
  const story = 'codegena-unified-ui-panels-panel-header-toolbar--graph-selected';

  await page.goto(getStoryUrl(story));

  const toolbar = page.getByRole('group', { name: 'Generated output view' });
  const graph = toolbar.getByRole('button', { name: 'Graph' });

  await expect(toolbar).toHaveCSS('border-top-width', '1px');
  await expect(graph).toHaveAttribute('aria-pressed', 'true');
  await expect(graph).toHaveCSS('border-top-width', '0px');
  await expect(graph).toHaveCSS('border-top-left-radius', '4px');
  await expect(graph).toHaveCSS('height', '34px');
  await expect(toolbar.getByRole('button', { name: 'List' })).toHaveCSS('height', '34px');

  const foreground = await graph.evaluate((button) => getComputedStyle(button).color);

  const list = toolbar.getByRole('button', { name: 'List' });

  await expect(list).toHaveCSS('color', foreground);
});
