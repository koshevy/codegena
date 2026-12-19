import { getStoryUrl } from '@codegena/util-e2e';
import { expect, test } from '@playwright/test';
import { basename } from 'node:path';
import {
  flattenDiagnosticMessageText,
  getPreEmitDiagnostics,
  type Diagnostic,
} from 'typescript';

import {
  compileConsumer,
  compileGeneratedDownload,
  expectValidTypeScript,
  getTypeDeclarations,
} from './generated-type-download';

interface ConsumerDiagnostic {
  code: number;
  fileName: string | undefined;
  line: number | undefined;
  message: string;
}

const rejectedProperties = [
  { line: 19, property: 'secret', type: 'PetWriteOnly' },
  { line: 20, property: 'id', type: 'PetReadOnly' },
  {
    line: 21,
    property: 'id',
    type: '{ name: string; secret: string; preview: boolean; }',
  },
  {
    line: 22,
    property: 'secret',
    type: '{ id: string; name: string; preview: boolean; }',
  },
  { line: 23, property: 'id', type: 'RegisteredPetReadOnly' },
  { line: 24, property: 'secret', type: 'IntakePetWriteOnly' },
];

const excessPropertyMessage = 'Object literal may only specify known properties, and';

test('checks valid and invalid consumers of downloaded property access types', async ({
  page,
}, testInfo) => {
  await page.goto(getStoryUrl('codegena-playground--oas-3-property-access'));

  const output = testInfo.outputPath('generated');
  const program = await compileGeneratedDownload(page, output);
  const queries = getTypeDeclarations(program).filter(({ name }) => (
    name.text === 'QueryParametersSavePet'
  ));

  expect(queries).toHaveLength(1);

  const valid = await compileConsumer(program, output, 'property-access-valid');

  expectValidTypeScript(valid);

  const invalid = await compileConsumer(program, output, 'property-access-invalid');
  const invalidDiagnostics = getPreEmitDiagnostics(invalid).map((diagnostic) => (
    mapCompilerDiagnostic(diagnostic)
  ));

  const expectedDiagnostics = rejectedProperties.map((property) => (
    mapRejectedPropertyToDiagnostic(property)
  ));

  expect(invalidDiagnostics).toEqual(expectedDiagnostics);
});

function mapCompilerDiagnostic({
  code,
  file,
  messageText,
  start,
}: Diagnostic): ConsumerDiagnostic {
  return {
    code,
    fileName: file && basename(file.fileName),
    line: file && start !== undefined
      ? file.getLineAndCharacterOfPosition(start).line + 1
      : undefined,
    message: flattenDiagnosticMessageText(messageText, '\n'),
  };
}

function mapRejectedPropertyToDiagnostic({
  line,
  property,
  type,
}: (typeof rejectedProperties)[number]): ConsumerDiagnostic {
  return {
    code: 2353,
    fileName: 'property-access-invalid.ts',
    line,
    message: `${excessPropertyMessage} '${property}' does not exist in type '${type}'.`,
  };
}
