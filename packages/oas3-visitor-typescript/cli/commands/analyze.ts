import type { CommandModule } from 'yargs';

import {
  formatAnalysisReport, inspectGraph, loadAnalysisGraph, summarizeGraph,
} from '../analysis';
import { getPlaygroundRoot, servePlayground } from '../playground';

interface AnalyzeCommandOptions {
  'schema': string;
  'inspect'?: string;
  'format': 'text' | 'json';
  'clearCache': boolean;
  'serve-ui': boolean;
}

export function createAnalyzeCommand(
  version: string,
): CommandModule<object, AnalyzeCommandOptions> {
  return {
    command: 'analyze <schema>',
    describe:
      'Summarize generated TypeScript, inspect dependencies and report diagnostics',
    builder: (command) =>
      command
        .positional('schema', {
          type: 'string',
          demandOption: true,
          describe: 'Path to the JSON Schema or OpenAPI specification',
        })
        .option('inspect', {
          type: 'string',
          requiresArg: true,
          describe:
            'Generated file path, declaration name or file.ts::Declaration ID',
        })
        .option('clearCache', {
          type: 'boolean',
          default: false,
          describe: 'Discard the cached graph for this specification before analysis',
        })
        .option('serve-ui', {
          type: 'boolean',
          default: false,
          describe: 'Serve the graph locally and open it in your default browser',
        })
        .option('format', {
          choices: ['text', 'json'] as const,
          default: 'text' as const,
          describe: 'Output format',
        }),
    handler: async ({ schema, inspect, format, clearCache, 'serve-ui': serveUi }) => {
      const playground = serveUi ? await getPlaygroundRoot() : undefined;
      const graph = await loadAnalysisGraph(schema, version, clearCache, playground);
      const report = inspect === undefined
        ? summarizeGraph(graph)
        : inspectGraph(graph, inspect);
      const output = format === 'json'
        ? JSON.stringify(report)
        : formatAnalysisReport(report);

      process.stdout.write(`${output}\n`);

      if (playground && graph.playgroundDigest) {
        await servePlayground(playground, graph.playgroundDigest, version);
      }
    },
  };
}
