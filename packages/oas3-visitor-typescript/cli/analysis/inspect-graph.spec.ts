import type { AnalysisGraph } from './analysis-graph-schema';
import { inspectGraph } from './inspect-graph';

describe('inspectGraph', () => {
  it('lists qualified IDs for an ambiguous name and resolves either ID', () => {
    const name = 'Result';
    const files = ['users.ts', 'repos.ts'];
    const declaration = {
      name,
      type: 'Interface' as const,
      source: { fileName: 'api.json', line: 1, col: 1 },
      diagnosticIds: [],
    };

    const graph: AnalysisGraph = {
      files,
      declarations: [
        { ...declaration, file: 'users.ts', id: 'users.ts::Result' },
        { ...declaration, file: 'repos.ts', id: 'repos.ts::Result' },
      ],
      imports: [],
      references: [['users.ts::Result', 'repos.ts::Result']],
      diagnostics: [],
    };

    expect(() => inspectGraph(graph, name)).toThrow([
      'Ambiguous declaration "Result". Use a qualified ID:',
      '  repos.ts::Result',
      '  users.ts::Result',
    ].join('\n'));

    expect(inspectGraph(graph, 'repos.ts::Result')).toEqual({
      kind: 'declaration', id: 'repos.ts::Result', file: 'repos.ts',
      type: 'Interface', source: declaration.source,
      references: [], referencedBy: ['users.ts::Result'], diagnostics: [],
    });
  });
});
