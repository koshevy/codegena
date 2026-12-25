import { startEmbeddedPlayground } from './journey';
import { expect, test } from '../../fixtures';

test('Playground offers a reload when a federation chunk returns 404', async ({
  context,
  page,
}) => {
  const missingChunk = /\/playground-remote\/[^/]+\.[a-f0-9]{16}\.js$/;

  await context.route(missingChunk, async (route) => {
    await route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' });
  });

  await startEmbeddedPlayground(page);

  const error = page.getByRole('main', { name: 'Couldn’t open Playground' });

  await expect(error).toBeVisible();
  await expect(error).not.toContainText('Loading chunk');
  await expect(error.getByRole('link', { name: 'Return to landing' })).toBeVisible();
  await context.unroute(missingChunk);
  await error.getByRole('button', { name: 'Reload page' }).click();

  await expect(page.getByRole('main', { name: 'Specification playground' }))
    .toBeVisible({ timeout: 90_000 });
  await expect(error).toHaveCount(0);
});
