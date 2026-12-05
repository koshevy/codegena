import type { CommandModule } from 'yargs';

import {
  formatAnalysisReport, inspectGraph, loadAnalysisGraph, summarizeGraph,
} from '../analysis';

interface AnalyzeCommandOptions {
  schema: string;
  inspect?: string;
  format: 'text' | 'json';
  clearCache: boolean;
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
        .option('format', {
          choices: ['text', 'json'] as const,
          default: 'text' as const,
          describe: 'Output format',
        }),
    handler: async ({ schema, inspect, format, clearCache }) => {
      const graph = await loadAnalysisGraph(schema, version, clearCache);
      const report = inspect === undefined
        ? summarizeGraph(graph)
        : inspectGraph(graph, inspect);
      const output = format === 'json'
        ? JSON.stringify(report)
        : formatAnalysisReport(report);

      process.stdout.write(`${output}\n`);
    },
  };
}
