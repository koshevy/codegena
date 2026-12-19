import { expect, test } from '@playwright/test';
import { join } from 'node:path';

import {
  compileGeneratedDownload,
  getImportedTypeReferences,
  getOmitProjections,
} from './generated-type-download';
import { gitHubFileCount, gitHubStoryUrl } from './github-story';

const readOnlyModels = [
  'CodeScanningAlert',
  'CodeScanningAnalysisDeletion',
  'CodeScanningAnalysis',
  'CodeScanningAutofix',
  'CodeScanningSarifsReceipt',
  'CodeScanningSarifsStatus',
  'DependabotAlert',
  'GlobalAdvisory',
  'RepositoryAdvisory',
  'SecretScanningAlertWithMetadata',
];

const alertResponseReferences = {
  'code-scanning/get-alert/response-code-scanning-get-alert.ts': [
    'BasicError',
    'BasicError',
    'CodeScanningAlertReadOnly',
  ],
  'code-scanning/update-alert/response-code-scanning-update-alert.ts': [
    'BasicError',
    'BasicError',
    'BasicError',
    'CodeScanningAlertReadOnly',
    'ScimError',
  ],
};

test('opens the GitHub REST API after conversion', async ({ page }, testInfo) => {
  test.setTimeout(120_000);

  await page.goto(gitHubStoryUrl);

  const conversion = page.getByRole('status', { name: 'Specification is converting' });

  await expect(conversion).toBeVisible();
  await expect(conversion).toBeHidden({ timeout: 90_000 });
  await expect(page.getByRole('status', {
    exact: true,
    name: `${gitHubFileCount} generated files in this specification`,
  })).toBeVisible();

  await test.step('compiles the download and checks for duplicate types', async () => {
    const output = testInfo.outputPath('generated');
    const program = await compileGeneratedDownload(page, output);
    const projections = getOmitProjections(program, 3990);

    expect(program.getRootFileNames()).toHaveLength(gitHubFileCount);

    expect(projections.map(({ base, name }) => ({ base, name })))
      .toEqual(readOnlyModels.map((base) => ({ base, name: `${base}ReadOnly` })));

    Object.entries(alertResponseReferences).forEach(([file, references]) => {
      expect(getImportedTypeReferences(program, join(output, file)), file)
        .toEqual(references);
    });
  });
});
