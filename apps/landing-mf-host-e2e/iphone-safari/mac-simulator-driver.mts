import { MobilecliDriver } from '@mobilewright/driver-mobilecli';
import { expect } from 'mobilewright';
import { statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Xcode writes videos on the Mac, so Docker can still see an empty file when recording
 * stops. Wait for the bytes before Playwright copies the clip. Mobilewright treats video
 * failures as optional, so mark each requested clip for CI to verify.
 */
export class MacSimulatorDriver extends MobilecliDriver {
  override async startRecording(
    options: Parameters<MobilecliDriver['startRecording']>[0],
  ): Promise<void> {
    writeFileSync(join(dirname(options.output), '.recording-requested'), '');
    await super.startRecording(options);
  }

  override async stopRecording(): ReturnType<MobilecliDriver['stopRecording']> {
    const recording = await super.stopRecording();
    const path = recording.output;

    if (path) {
      await expect.poll(() => statSync(path, { throwIfNoEntry: false })?.size ?? 0)
        .toBeGreaterThan(0);
    }

    return recording;
  }
}
