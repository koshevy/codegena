import { CollectingLogger, logger, type Logger } from '@codegena/oas3-core/logger';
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
import { terminalColors } from './terminal-colors';

type GeneratedGroups = Awaited<ReturnType<typeof jsonSchemaToTypescript>>;

async function generateGroups(
  schema: string | undefined,
  mode: JsonSchemaToTypescriptProps['mode'],
  schemaLogger: Logger | undefined,
  plugins?: string,
): Promise<GeneratedGroups> {
  const source = await readSchemaSource(resolveSchemaLocation(schema));
  const visitors = await loadVisitorPlugins(plugins, source.location);

  return jsonSchemaToTypescript({
    jsoncTextData: source.bytes.toString('utf8'),
    logger: schemaLogger,
    mode,
    srcFileId: source.sourceFileId,
  }, visitors);
}

export async function convertSchema(
  schema: string | undefined,
  outputDirectory: string,
  mode: JsonSchemaToTypescriptProps['mode'],
  isSilent = false,
  plugins?: string,
): Promise<string[]> {
  const groups = await generateGroups(
    schema,
    mode,
    isSilent ? logger({ level: 'silent' }) : undefined,
    plugins,
  );

  const outputPlans = createOutputPlans(groups, outputDirectory);

  await createOutputDirectories(outputPlans);
  await writeOutputBatches(outputPlans);

  return outputPlans.map(({ outputPath }) => outputPath);
}

/**
 * Generates one file and prints it to stdout. Warnings go to stderr, so stdout
 * holds only the code. Plugin files follow the types, each under its own name.
 */
export async function convertSchemaToStdout(
  schema: string | undefined,
  isSilent = false,
  plugins?: string,
): Promise<void> {
  const stderrCollector = new CollectingLogger({
    colorize: terminalColors(process.stderr).enabled,
    output: (line) => {
      process.stderr.write(`${line}\n`);
    },
  });

  const groups = await generateGroups(
    schema,
    'singleFile',
    isSilent ? logger({ level: 'silent' }) : stderrCollector.logger,
    plugins,
  );

  const texts = await Promise.all(groups.map(async (group) => {
    const renderedText = await group.toString();
    const text = renderedText.trimEnd();

    return groups.length > 1 ? `// ${group.fileName}\n${text}` : text;
  }));

  process.stdout.write(`${texts.join('\n\n')}\n`);
}
