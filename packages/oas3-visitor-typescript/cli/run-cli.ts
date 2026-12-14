import { createGreeting } from '@codegena/oas3-visitor-typescript/greeting';
import { createRequire } from 'node:module';
import { basename } from 'node:path';
import * as z from 'zod/mini';

import { createConvertCommand, createGraphCommand } from './commands';
import { MissingSchemaError } from './read-schema-source';
import { writeRootHelpExample } from './terminal-output';

const requireFromCli = createRequire(import.meta.url);
const cliPackage = z.object({ name: z.string(), version: z.string() });
const packageJson = cliPackage.parse(requireFromCli('./package.json'));
const programDescription = [
  'Generate TypeScript from JSON Schema and OpenAPI 3 with an AST-powered engine.',
  'Dependency graphs and source metadata support IDEs, AI agents, and other tools.',
].join(' ');

export async function runCli(args = process.argv.slice(2)): Promise<void> {
  const { default: yargs } = await import('yargs');
  const y = yargs(args);
  const isMissingCommand = args.length === 0;
  let hasShownErrorHelp = false;

  const showHelpOnError = (): void => {
    // Yargs may report a failed option check more than once.
    if (hasShownErrorHelp) {
      return;
    }

    hasShownErrorHelp = true;
    y.showHelp((help) => {
      process.stderr.write(`${help}\n\n`);
    });
  };

  await y
    .scriptName(basename(packageJson.name))
    .parserConfiguration({ 'duplicate-arguments-array': false })
    .version(packageJson.version)
    .wrap(Math.max(90, y.terminalWidth()))
    .usage('$0 <command> [options]')
    .epilogue(programDescription)
    .option('plugins', {
      type: 'string',
      requiresArg: true,
      describe: [
        'Comma-separated npm package entrypoints or local file paths',
        'for additional parser visitors',
      ].join(' '),
    })
    .option('silent', {
      type: 'boolean',
      default: false,
      describe: 'Hide greetings, progress and server messages',
    })
    .check(() => args.every((arg) => (
      !arg.startsWith('--silent=') || arg === '--silent=true' || arg === '--silent=false'
    )) || 'Use --silent=true or --silent=false')
    .command(createConvertCommand(args))
    .command(createGraphCommand(packageJson.version))
    .demandCommand(1)
    .strict()
    .help()
    .fail((message, error) => {
      showHelpOnError();

      throw new Error(message, { cause: error });
    })
    .parseAsync(isMissingCommand ? ['--help'] : args, {}, (error, argv, output) => {
      if (error instanceof MissingSchemaError) {
        showHelpOnError();
      }

      if (error || !output) {
        return;
      }

      const shouldShowGreeting = !argv.silent && !argv['version'] && !argv._.length;

      if (shouldShowGreeting) {
        process.stdout.write(`${createGreeting()}\n`);

        if (argv['help']) {
          writeRootHelpExample();
        }
      }

      process.stdout.write(`${output}\n`);
    });

  if (isMissingCommand) {
    throw new Error(
      'To get started, use "graph" to explore a schema or "convert" to generate types.',
    );
  }
}
