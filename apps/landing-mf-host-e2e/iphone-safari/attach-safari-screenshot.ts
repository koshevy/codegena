import type { test } from '@mobilewright/test';
import type { Screen } from 'mobilewright';

export async function attachSafariScreenshot(
  info: ReturnType<typeof test.info>,
  screen: Screen,
  name: string,
): Promise<void> {
  await info.attach(name, { body: await screen.screenshot(), contentType: 'image/png' });
}
