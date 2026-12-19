import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test, type Page } from '@playwright/test';
import { join, relative, sep } from 'node:path';
import {
  isExportDeclaration,
  isImportDeclaration,
  isSourceFile,
  isStringLiteral,
  type Program,
  type Statement,
} from 'typescript';

import { expectSourceLine } from './file-details-navigation';
import {
  compileConsumer,
  compileGeneratedDownload,
  expectValidTypeScript,
  getImportedTypeReferences,
  getOmitProjections,
} from './generated-type-download';

const requestFiles = [
  'items/create-new-item/request-items-create-new-item.ts',
  'items/update-item-details/request-items-update-item-details.ts',
];

const responseFiles = [
  'items/create-new-item/response-items-create-new-item.ts',
  'items/get-details-by-id/response-items-get-details-by-id.ts',
  'items/update-item-details/response-items-update-item-details.ts',
  'items/update-subset-attributes/response-items-update-subset-attributes.ts',
];

const inheritedReadOnlyKeys = ['createdAt', 'id', 'lastEditedBy', 'state', 'updatedAt'];

const modelReferences = {
  'files/get-all-inside-item/files-get-all-files-inside-item-response.ts': ['File'],
  'items/_common/field.ts': ['GeneratorRecipe'],
  'items/_common/full-item-read-only.ts': ['FullItem'],
  'items/_common/full-item-write-only.ts': ['FullItem'],
  'items/_common/full-item.ts': ['Field', 'File', 'Item'],
  'items/_common/generator-recipe.ts': [],
  'items/_common/item.ts': [],
  'items/get-all/items-get-all-response.ts': ['Item'],
  'items/update-item-summary/item-read-only.ts': ['Item'],
  'items/update-item-summary/item-write-only.ts': ['Item'],
  'items/update-item-summary/request-items-update-item-summary.ts': ['ItemWriteOnly'],
  'items/update-item-summary/response-items-update-item-summary.ts': [
    'ErrorResponse',
    'ErrorResponse',
    'ErrorResponse',
    'ErrorResponse',
    'ItemReadOnly',
  ],
};

test('reuses one projection per mode throughout 1Password Connect', async ({
  page,
}, testInfo) => {
  await page.goto(getStoryUrl('codegena-playground--one-password-property-access'));

  const output = testInfo.outputPath('generated');
  const program = await compileGeneratedDownload(page, output);

  expect(program.getRootFileNames()).toHaveLength(82);
  expect(getOmitProjections(program, 62)).toEqual([
    { base: 'File', keys: ['content_path'], name: 'FileReadOnly' },
    {
      base: 'FullItem',
      keys: inheritedReadOnlyKeys,
      name: 'FullItemReadOnly',
    },
    { base: 'FullItem', keys: ['favorite'], name: 'FullItemWriteOnly' },
    { base: 'Item', keys: inheritedReadOnlyKeys, name: 'ItemReadOnly' },
    { base: 'Item', keys: ['favorite'], name: 'ItemWriteOnly' },
    { base: 'Vault', keys: ['createdAt', 'updatedAt'], name: 'VaultReadOnly' },
  ]);

  requestFiles.forEach((file) => {
    expect(getImportedTypeReferences(program, join(output, file)), file)
      .toEqual(['FullItemWriteOnly']);
  });

  responseFiles.forEach((file) => {
    const references = getImportedTypeReferences(program, join(output, file));

    expect(references.filter((name) => name !== 'ErrorResponse'), file)
      .toEqual(['FullItemReadOnly']);
  });

  Object.entries(modelReferences).forEach(([file, references]) => {
    expect(getImportedTypeReferences(program, join(output, file)), file)
      .toEqual(references);
  });

  const consumer = await compileConsumer(program, output, 'one-password-property-access');

  expectValidTypeScript(consumer);
  await expectRenderedImports(page, program, output);
});

test('reveals the JSON query type on the parameters line', async ({ page }) => {
  await page.goto(getStoryUrl('codegena-playground--one-password-property-access'));

  const editor = page.getByRole('textbox', { name: 'Source schema code editor' });

  await editor.press('Control+g');
  await page.keyboard.insertText('58');
  await page.keyboard.press('Enter');
  await expectSourceLine(page, 58, '"parameters"');
  await page.getByRole('button', {
    name: 'Reveal generated declarations for line 58',
    exact: true,
  }).click();

  await expect(page.getByRole('heading', {
    name: 'activity/query-parameters-activity-get-api-requests.ts',
    exact: true,
  })).toBeVisible();
});

async function expectRenderedImports(
  page: Page,
  program: Program,
  output: string,
): Promise<void> {
  await page.getByRole('button', { exact: true, name: 'Graph' }).click();

  const header = page.getByRole('group', { name: 'Generated output header' });

  await header.click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Expand all directories' }).click();

  const edges = page.getByRole('img', {
    name: /^import edge from /,
  });

  await expect.poll(() => edges.evaluateAll((elements) => (
    elements.map((element) => element.getAttribute('aria-label')).toSorted()
  ))).toEqual(getImportEdgeLabels(program, output));
}

function getImportEdgeLabels(program: Program, output: string): string[] {
  const checker = program.getTypeChecker();

  const relativeId = (file: string): string => (
    relative(output, file).replaceAll(sep, '/')
  );

  return program.getRootFileNames().flatMap((path) => getSourceImports(path)).toSorted();

  function getSourceImports(path: string): string[] {
    const source = program.getSourceFile(path);

    if (!source) {
      throw new Error(`Missing generated source file ${path}.`);
    }

    return source.statements.flatMap((statement) => readImportEdge(statement, path));
  }

  function readImportEdge(statement: Statement, path: string): string[] {
    if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) {
      return [];
    }

    const specifier = statement.moduleSpecifier;

    if (!specifier || !isStringLiteral(specifier) || !specifier.text.startsWith('.')) {
      return [];
    }

    const target = checker.getSymbolAtLocation(specifier)?.valueDeclaration;

    if (!target || !isSourceFile(target)) {
      throw new Error(`Cannot resolve ${specifier.text} imported by ${path}.`);
    }

    return [`import edge from ${relativeId(path)} to ${relativeId(target.fileName)}`];
  }
}
