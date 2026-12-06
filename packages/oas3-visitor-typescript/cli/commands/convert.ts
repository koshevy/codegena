import { createGreeting } from '@codegena/oas3-visitor-typescript/greeting';
import type { CommandModule } from 'yargs';

import type { CliOptions } from '../cli-options';
import { convertSchema } from '../convert-schema';
import { getElapsedSeconds, writeConversionSummary } from '../utils';

interface ConvertCommandOptions extends CliOptions {
  schemaFilePath: string;
  outputDir: string;
  mode: 'singleFile' | 'separateFiles';
}

export const convertCommand: CommandModule<CliOptions, ConvertCommandOptions> = {
  command: 'convert',
  describe: 'Convert a JSON Schema file to TypeScript declarations',
  builder: (command) =>
    command
      .option('schemaFilePath', {
        type: 'string',
        demandOption: true,
        describe: 'Path to the JSON Schema file',
      })
      .option('outputDir', {
        alias: 'o',
        type: 'string',
        demandOption: true,
        describe: 'Directory for generated files',
      })
      .option('mode', {
        choices: ['singleFile', 'separateFiles'] as const,
        default: 'singleFile' as const,
        describe: 'Whether to combine declarations or create separate files',
      }),
  handler: async (options) => {
    if (!options.silent) process.stdout.write(`${createGreeting()}\n`);

    const startedAt = performance.now();

    const outputPaths = await convertSchema(
      options.schemaFilePath,
      options.outputDir,
      options.mode,
      options.silent,
    );

    if (!options.silent) {
      writeConversionSummary(outputPaths.length, getElapsedSeconds(startedAt));
    }
  },
};
