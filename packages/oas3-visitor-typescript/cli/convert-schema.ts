import { logger } from '@codegena/oas3-core/logger';
import {
  jsonSchemaToTypescript,
  type JsonSchemaToTypescriptProps,
} from '@codegena/oas3-visitor-typescript';

import {
  createOutputDirectories,
  createOutputPlans,
  writeOutputBatches,
} from './output-files';
import { readSchemaSource, resolveSchemaLocation } from './read-schema-source';

export async function convertSchema(
  schema: string,
  outputDirectory: string,
  mode: JsonSchemaToTypescriptProps['mode'],
  isSilent = false,
): Promise<string[]> {
  const { bytes, sourceFileId } = await readSchemaSource(resolveSchemaLocation(schema));
  const groups = await jsonSchemaToTypescript({
    jsoncTextData: bytes.toString('utf8'),
    logger: isSilent ? logger({ level: 'silent' }) : undefined,
    mode,
    srcFileId: sourceFileId,
  });

  const outputPlans = createOutputPlans(groups, outputDirectory);

  await createOutputDirectories(outputPlans);
  await writeOutputBatches(outputPlans);

  return outputPlans.map(({ outputPath }) => outputPath);
}
