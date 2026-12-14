import { createGreeting } from '@codegena/oas3-visitor-typescript/greeting';
import type { CommandModule } from 'yargs';
import { Parser } from 'yargs/helpers';

import type { CliOptions } from '../cli-options';
import { convertSchema, convertSchemaToStdout } from '../convert-schema';
import { getElapsedSeconds, writeConversionSummary } from '../utils';

interface ConvertCommandOptions extends CliOptions {
  schema?: string;
  outputDir: string;
  mode: 'singleFile' | 'separateFiles' | 'stdout';
}

export function createConvertCommand(args: string[]): CommandModule<
  CliOptions, ConvertCommandOptions
> {
  // Yargs counts positional arguments before resolving option aliases.
  const flags = Parser(args, { boolean: ['help'], string: ['schemaFilePath'] });
  const isNamedSchemaInvocation = Object.hasOwn(flags, 'schemaFilePath')
    && flags['help'] !== true;

  return {
    command: isNamedSchemaInvocation ? 'convert' : 'convert [schema]',
    describe: 'Convert a JSON Schema file to TypeScript declarations',
    builder: (command) =>
      command
        .positional('schema', {
          alias: 'schemaFilePath',
          type: 'string',
          describe: [
            'File path or HTTP(S) URL to a JSON Schema or OpenAPI',
            'specification. Omit it to read stdin',
          ].join(' '),
        })
        .option('outputDir', {
          alias: 'o',
          type: 'string',
          default: './generated',
          describe: 'Directory for generated files',
        })
        .option('mode', {
          choices: ['singleFile', 'separateFiles', 'stdout'] as const,
          default: 'separateFiles' as const,
          describe: [
            'Whether to combine declarations, create separate files,',
            'or print one file to stdout',
          ].join(' '),
        }),
    handler: async (options) => {
      if (options.mode === 'stdout') {
        await convertSchemaToStdout(options.schema, options.silent, options.plugins);

        return;
      }

      if (!options.silent) {
        process.stdout.write(`${createGreeting()}\n`);
      }

      const startedAt = performance.now();

      const outputPaths = await convertSchema(
        options.schema,
        options.outputDir,
        options.mode,
        options.silent,
        options.plugins,
      );

      if (!options.silent) {
        writeConversionSummary(outputPaths.length, getElapsedSeconds(startedAt));
      }
    },
  };
}
