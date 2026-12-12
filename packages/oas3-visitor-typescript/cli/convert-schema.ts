import { logger } from '@codegena/oas3-core/logger';
import {
  jsonSchemaToTypescript,
  type JsonSchemaToTypescriptProps,
} from '@codegena/oas3-visitor-typescript';

import { loadVisitorPlugins } from './load-visitor-plugins';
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
  plugins?: string,
): Promise<string[]> {
  const source = await readSchemaSource(resolveSchemaLocation(schema));
  const visitors = await loadVisitorPlugins(plugins, source.location);

  const groups = await jsonSchemaToTypescript({
    jsoncTextData: source.bytes.toString('utf8'),
    logger: isSilent ? logger({ level: 'silent' }) : undefined,
    mode,
    srcFileId: source.sourceFileId,
  }, visitors);

  const outputPlans = createOutputPlans(groups, outputDirectory);

  await createOutputDirectories(outputPlans);
  await writeOutputBatches(outputPlans);

  return outputPlans.map(({ outputPath }) => outputPath);
}
