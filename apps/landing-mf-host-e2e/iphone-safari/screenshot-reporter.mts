import type {
  FullResult, Reporter, TestCase, TestResult,
} from '@playwright/test/reporter';
import {
  copyFileSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, unlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join } from 'node:path';

function filename(label: string): string {
  return label.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replaceAll(/^-|-$/g, '');
}

function saveScreenshots(test: TestCase, result: TestResult): void {
  const images = result.attachments.filter(({ contentType }) => (
    contentType === 'image/png'
  ));
  const spec = test.location.file;
  const directory = join(
    dirname(spec), 'screenshots', basename(spec, '.spec.ts'), filename(test.title),
  );

  mkdirSync(directory, { recursive: true });

  const previous = new Set(readdirSync(directory).filter((file) => (
    /^\d{2,}-.*\.png$/.test(file)
  )));

  const staging = mkdtempSync(join(directory, '.capture-'));

  try {
    images.forEach(({ body, name, path }, index) => {
      const order = String(index + 1).padStart(2, '0');
      const destination = join(staging, `${order}-${filename(name)}.png`);

      if (body) {
        writeFileSync(destination, body);
      }
      else if (path) {
        copyFileSync(path, destination);
      }
      else {
        throw new Error(`Missing screenshot data for "${name}" in "${test.title}"`);
      }
    });

    readdirSync(staging).forEach((file) => {
      renameSync(join(staging, file), join(directory, file));
      previous.delete(file);
    });
    previous.forEach((file) => unlinkSync(join(directory, file)));
  }
  finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

/** Save the journey's named native frames in capture order beside its spec. */
export default class ScreenshotReporter implements Reporter {
  private failed = false;

  onTestEnd(test: TestCase, result: TestResult): void {
    if (result.status !== 'passed') {
      return;
    }

    try {
      saveScreenshots(test, result);
    }
    catch (error) {
      this.failed = true;
      throw error;
    }
  }

  onEnd(result: FullResult): Promise<{ status: FullResult['status'] }> {
    return Promise.resolve({ status: this.failed ? 'failed' : result.status });
  }
}
