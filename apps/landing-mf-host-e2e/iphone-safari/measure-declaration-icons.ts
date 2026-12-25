import type { Page } from 'mobilewright';

import { type captureSafariFrame, encodeSafariFrame } from './safari-native-surface';

interface DeclarationIcon {
  name: string;
  offset: number;
  paintedPixels: number;
}

export async function measureDeclarationIcons(
  page: Page,
  frame: Awaited<ReturnType<typeof captureSafariFrame>>,
): Promise<DeclarationIcon[]> {
  return page.evaluate(async ({ bounds, image }) => {
    const screenshot = new Image();

    screenshot.src = `data:image/png;base64,${image}`;
    await screenshot.decode();

    const scale = screenshot.naturalWidth / bounds.width;
    const canvas = document.createElement('canvas');

    canvas.width = screenshot.naturalWidth;
    canvas.height = screenshot.naturalHeight;

    const paint = canvas.getContext('2d');

    if (!paint) {
      throw new Error('Cannot read the Safari screenshot.');
    }

    paint.drawImage(screenshot, 0, 0);

    return ['AlertHtmlUrl', 'AlertNumber', 'AlertUpdatedAt'].map((name) => {
      const row = [...document.querySelectorAll('[data-line]')].find((candidate) => (
        candidate.textContent?.startsWith(`export type ${name} =`)
      ));
      const svg = document.querySelector<SVGElement>(
        `button[aria-label^="Reveal ${name} in source schema"] svg`,
      );

      if (!row || !svg) {
        throw new Error(`Missing row or icon for ${name}`);
      }

      const glyph = svg.getBoundingClientRect();
      const line = row.getBoundingClientRect();
      const center = document.elementFromPoint(
        glyph.x + glyph.width / 2, glyph.y + glyph.height / 2,
      );

      if (!center || !svg.closest('button')?.contains(center)) {
        throw new Error(`${name} is outside the visible file list.`);
      }

      // Sample the icon's own stroke color in the native screenshot.
      const pixels = paint.getImageData(
        Math.round(glyph.x * scale),
        Math.round((bounds.top + glyph.y) * scale),
        Math.round(glyph.width * scale),
        Math.round(glyph.height * scale),
      ).data;

      paint.fillStyle = getComputedStyle(svg).color;
      paint.fillRect(0, 0, 1, 1);

      const [red, green, blue] = paint.getImageData(0, 0, 1, 1).data;
      let paintedPixels = 0;

      for (let i = 0; i < pixels.length; i += 4) {
        if (Math.max(
          Math.abs(pixels[i] - red),
          Math.abs(pixels[i + 1] - green),
          Math.abs(pixels[i + 2] - blue),
        ) < 24) {
          paintedPixels++;
        }
      }

      return {
        name, paintedPixels,
        offset: Math.abs(glyph.top + glyph.height / 2 - line.top - line.height / 2),
      };
    });
  }, {
    bounds: frame.bounds,
    image: encodeSafariFrame(frame),
  });
}
