import type { CommandModule } from 'yargs';

import type { CliOptions } from '../cli-options';
import { formatGraphviz, loadGraph } from '../graph';
import { getPlaygroundRoot, servePlayground, writePlaygroundGraph } from '../playground';
import { writeGraphStart } from '../terminal-output';

interface GraphCommandOptions extends CliOptions {
  schema: string;
  format: 'json' | 'web' | 'graphviz';
}

export function createGraphCommand(version: string): CommandModule<
  CliOptions, GraphCommandOptions
> {
  return {
    command: 'graph <schema>',
    describe: 'Export the specification graph or explore it in the Playground',
    builder: (command) => command
      .positional('schema', {
        type: 'string',
        demandOption: true,
        describe: 'Path to a JSON Schema or OpenAPI specification',
      })
      .option('format', {
        choices: ['json', 'web', 'graphviz'] as const,
        default: 'json' as const,
        requiresArg: true,
        describe: 'Write graph JSON, open the Playground, or write Graphviz DOT',
      }),
    handler: async ({ schema, format, silent }) => {
      writeGraphStart(schema, silent);

      const { graph, sourceText } = await loadGraph(schema, version);

      if (format === 'web') {
        const root = await getPlaygroundRoot();
        const digest = await writePlaygroundGraph(root, graph, sourceText);

        await servePlayground(root, digest, version, silent);
        return;
      }

      const output = format === 'json' ? JSON.stringify(graph) : formatGraphviz(graph);

      process.stdout.write(`${output}\n`);
    },
  };
}
