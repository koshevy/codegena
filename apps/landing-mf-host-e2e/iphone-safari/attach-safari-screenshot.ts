import { coreVersionScreenshotStylePath } from '@codegena/util-e2e/options';
import type { test } from '@mobilewright/test';
import type { Page, Screen } from 'mobilewright';
import { readFile } from 'node:fs/promises';

export async function attachSafariScreenshot(
  info: ReturnType<typeof test.info>,
  screen: Screen,
  name: string,
): Promise<void> {
  await info.attach(name, { body: await screen.screenshot(), contentType: 'image/png' });
}

export async function attachSafariScreenshotWithVersionMask(
  info: ReturnType<typeof test.info>,
  page: Page,
  screen: Screen,
  name: string,
): Promise<void> {
  const mask = await readFile(coreVersionScreenshotStylePath, 'utf8');

  try {
    await page.evaluate(async (rules) => {
      const style = document.createElement('style');

      style.id = 'safari-screenshot-version-mask';
      style.textContent = rules;
      document.head.append(style);
      await new Promise<void>((resolve) => requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      }));
    }, mask);
    await attachSafariScreenshot(info, screen, name);
  }
  finally {
    await page.evaluate(() => {
      document.getElementById('safari-screenshot-version-mask')?.remove();
    });
  }
}
