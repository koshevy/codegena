import { getStoryUrl } from '@codegena/util-e2e';
import { expect, type Page } from '@playwright/test';

export const gitHubFileCount = 5267;

export const gitHubStoryUrl = getStoryUrl(
  'codegena-playground--git-hub-rest-api-with-persistence',
);

export async function openGitHubStory(page: Page): Promise<void> {
  await page.goto(gitHubStoryUrl);
  await expect(page.getByRole('status', {
    exact: true,
    name: `${gitHubFileCount} generated files in this specification`,
  })).toBeVisible({ timeout: 90_000 });
}
