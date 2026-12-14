import type { CommandModule } from 'yargs';

import type { CliOptions } from '../cli-options';
import { formatGraphviz, loadGraph } from '../graph';
import { getPlaygroundRoot, servePlayground, writePlaygroundGraph } from '../playground';
import { getSchemaFileName, resolveSchemaLocation } from '../read-schema-source';
import { writeGraphStart } from '../terminal-output';

interface GraphCommandOptions extends CliOptions {
  schema?: string;
  format: 'json' | 'web' | 'graphviz';
  mode: 'singleFile' | 'separateFiles' | 'stdout';
  port: number;
}

export const defaultPlaygroundPort = 5338;

export function createGraphCommand(version: string): CommandModule<
  CliOptions, GraphCommandOptions
> {
  return {
    command: 'graph [schema]',
    describe: 'Export the specification graph or explore it in the Playground',
    builder: (command) => command
      .positional('schema', {
        type: 'string',
        describe: [
          'File path or HTTP(S) URL to a JSON Schema or OpenAPI',
          'specification. Omit it to read stdin',
        ].join(' '),
      })
      .option('format', {
        choices: ['json', 'web', 'graphviz'] as const,
        default: 'json' as const,
        requiresArg: true,
        describe: 'Write graph JSON, open the Playground, or write Graphviz DOT',
      })
      .option('mode', {
        choices: ['singleFile', 'separateFiles', 'stdout'] as const,
        default: 'separateFiles' as const,
        describe: [
          'Build the graph from one file or separate files;',
          'stdout is one file printed to stdout',
        ].join(' '),
      })
      .option('port', {
        type: 'number',
        default: defaultPlaygroundPort,
        requiresArg: true,
        describe: 'Local port for --format=web; 0 picks a free port',
      })
      .check(({ format, mode }) => (
        mode !== 'stdout' || format !== 'web'
      ) || '--mode=stdout prints the graph, so it cannot be used with --format=web')
      .check(({ port }) => (
        Number.isSafeInteger(port) && port >= 0 && port <= 65535
      ) || '--port must be an integer from 0 to 65535'),
    handler: async ({
      schema, format, mode, port, silent, plugins,
    }) => {
      const location = resolveSchemaLocation(schema);

      writeGraphStart(getSchemaFileName(location), silent);

      const isWeb = format === 'web';
      const graphMode = mode === 'separateFiles' ? 'separateFiles' : 'singleFile';
      const { graph, sourceText } = await loadGraph(
        location, version, isWeb, plugins, graphMode,
      );

      if (isWeb) {
        const root = await getPlaygroundRoot();
        const digest = await writePlaygroundGraph(root, graph, sourceText);

        await servePlayground(root, digest, version, silent, port);

        return;
      }

      const output = format === 'json'
        ? JSON.stringify(graph)
        : formatGraphviz(graph);

      process.stdout.write(`${output}\n`);
    },
  };
}
