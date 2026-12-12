import type { Page } from 'mobilewright';

interface FileScrollMeasurements {
  contentHeightChange: number;
  fileCount: number;
  fileHeightRange: number;
  filePositionChange: number;
  forwardDistance: number;
  reverseDistance: number;
}

export async function observeFileScroll(page: Page): Promise<void> {
  await page.evaluate(() => {
    const list = document.querySelector<HTMLElement>(
      '[aria-label="Generated file details"]',
    );

    if (!list) {
      throw new Error('Generated file details is missing.');
    }

    const initialHeight = list.scrollHeight;
    const firstPositions = new Map<string, { top: number; height: number }>();
    const measurements: FileScrollMeasurements = {
      contentHeightChange: 0,
      fileCount: 0,
      fileHeightRange: 0,
      filePositionChange: 0,
      forwardDistance: 0,
      reverseDistance: 0,
    };
    let lastOffset = list.scrollTop;
    let frame = window.requestAnimationFrame(sample);

    function sample(): void {
      if (!list) {
        return;
      }

      const offset = list.scrollTop;
      const travelled = offset - lastOffset;
      const viewport = list.getBoundingClientRect();
      const files = list.querySelectorAll<HTMLElement>('[data-details-row="file"]');

      measurements.forwardDistance += Math.max(0, travelled);
      measurements.reverseDistance += Math.max(0, -travelled);
      measurements.contentHeightChange = Math.max(
        measurements.contentHeightChange,
        Math.abs(list.scrollHeight - initialHeight),
      );
      lastOffset = offset;

      for (const file of files) {
        const index = file.dataset['index'];
        const bounds = file.getBoundingClientRect();

        if (!index || bounds.bottom <= viewport.top || bounds.top >= viewport.bottom) {
          continue;
        }

        const top = bounds.top - viewport.top + offset;
        const first = firstPositions.get(index);

        if (first) {
          measurements.filePositionChange = Math.max(
            measurements.filePositionChange,
            Math.abs(top - first.top),
            Math.abs(bounds.height - first.height),
          );
        }
        else {
          firstPositions.set(index, { top, height: bounds.height });
        }
      }

      frame = window.requestAnimationFrame(sample);
    }

    window.addEventListener('safari-test-end-file-scroll', () => {
      window.cancelAnimationFrame(frame);
      measurements.fileCount = firstPositions.size;

      const heights = [...firstPositions.values()].map(({ height }) => height);

      measurements.fileHeightRange = Math.max(...heights) - Math.min(...heights);
      document.documentElement.dataset['fileScrollMeasurements'] = JSON.stringify(
        measurements,
      );
    }, { once: true });
  });
}

export async function readFileScrollMeasurements(
  page: Page,
): Promise<FileScrollMeasurements> {
  const measurements = await page.evaluate(() => {
    window.dispatchEvent(new Event('safari-test-end-file-scroll'));

    return document.documentElement.dataset['fileScrollMeasurements'];
  });

  if (!measurements) {
    throw new Error('No file scroll measurements were collected.');
  }

  return JSON.parse(measurements) as FileScrollMeasurements;
}
