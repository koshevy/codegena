import { logger } from '@codegena/oas3-core/logger';
import {
  jsonSchemaToTypescript,
  type JsonSchemaToTypescriptProps,
} from '@codegena/oas3-visitor-typescript';
import { resolve } from 'node:path';

import {
  createOutputDirectories,
  createOutputPlans,
  writeOutputBatches,
} from './output-files';

export async function convertSchema(
  schemaFilePath: string,
  outputDirectory: string,
  mode: JsonSchemaToTypescriptProps['mode'],
  isSilent = false,
): Promise<string[]> {
  const groups = await jsonSchemaToTypescript({
    logger: isSilent ? logger({ level: 'silent' }) : undefined,
    mode,
    srcFilePath: resolve(schemaFilePath),
  });

  const outputPlans = createOutputPlans(groups, outputDirectory);

  await createOutputDirectories(outputPlans);
  await writeOutputBatches(outputPlans);

  return outputPlans.map(({ outputPath }) => outputPath);
}
