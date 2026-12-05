import { createGreeting } from '@codegena/oas3-visitor-typescript/greeting';
import { createRequire } from 'node:module';
import { basename } from 'node:path';
import * as z from 'zod/mini';

import { convertCommand, createAnalyzeCommand } from './commands';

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

  await y
    .scriptName(basename(packageJson.name))
    .version(packageJson.version)
    .wrap(Math.max(90, y.terminalWidth()))
    .usage(`${createGreeting()}\n$0 <command> [options]`)
    .epilogue(programDescription)
    .command(convertCommand)
    .command(createAnalyzeCommand(packageJson.version))
    .demandCommand(1)
    .strict()
    .help()
    .parseAsync();
}
