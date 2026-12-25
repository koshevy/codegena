import type { UltimateParserVisitor } from '@codegena/oas3-core/ultimate-parser';

import { convertSourceToGraph } from './convert-source-to-graph';

function createVisitor(
  programmingLanguage: string, fileName = 'account.txt',
): UltimateParserVisitor {
  const language = { programmingLanguage, programmingLanguageVersion: '1' };

  return {
    createFallbackType: jest.fn(),
    getProgrammingLanguageInfo: () => language,
    renderTransitiveNodeWithoutImports: ({ transitiveNode }) => ({
      ...language,
      ast: { name: 'Account' },
      identifierName: 'Account',
      relativeFilePath: fileName,
      toString: async () => 'Account',
      transitiveNode,
    }),
    renderTransitiveNodeImports: async () => [],
    groupInSingleFile: (groupedItems) => ({
      fileName, groupedItems, sourceFile: {},
      toString: async () => 'Account',
    }),
    groupInSeparatedFiles: async (groupedItems) => [{
      fileName, groupedItems, sourceFile: {},
      toString: async () => 'Account',
    }, {
      fileName: 'index.txt', groupedItems: [], sourceFile: {}, toString: async () => '',
    }],
  };
}

describe('convertSourceToGraph', () => {
  const input = {
    sourceFileId: 'account.json',
    sourceText: '{"title":"Account","type":"string"}',
  };

  it.each(['singleFile', 'separateFiles'] as const)(
    'preserves both visitors’ declarations when filenames collide in %s mode',
    async (mode) => {
      const graph = await convertSourceToGraph({ ...input, mode }, [
        createVisitor('Text'), createVisitor('Markdown'),
      ]);
      const byId = new Map(graph.nodes.map((node) => [node.id, node.data]));

      expect(byId.size).toBe(graph.nodes.length);
      expect(byId.get('account.txt::Account')).toMatchObject({
        programmingLanguage: 'Text', text: 'Account',
      });
      expect(byId.get('account.txt#2::Account')).toMatchObject({
        programmingLanguage: 'Markdown', text: 'Account',
      });
      if (mode === 'separateFiles') {
        expect(byId.get('index.txt')?.programmingLanguage).toBe('Text');
        expect(byId.get('index.txt#2')?.programmingLanguage).toBe('Markdown');
      }
    },
  );

  it('keeps a file distinct from a directory produced by another visitor', async () => {
    const graph = await convertSourceToGraph({
      sourceFileId: 'api.json',
      sourceText: '{"openapi":"3.1.0","info":{"title":"API","version":"1"},"paths":{}}',
    }, [createVisitor('Text', 'models'), createVisitor('Markdown', 'models/api.txt')]);
    const directory = graph.nodes.find(({ data }) => (
      data.relativeDirectoryPath === './models'
    ));
    const file = graph.nodes.find((node) => node.id === 'models/api.txt');

    const nodeIds = new Set(graph.nodes.map(({ id }) => id));
    const edgeIds = new Set(graph.edges.map(({ id }) => id));

    expect(directory?.id).toBe('models#2');
    expect(file?.parentId).toBe(directory?.id);
    expect(nodeIds.size).toBe(graph.nodes.length);
    expect(edgeIds.size).toBe(graph.edges.length);
  });

  it('rejects an empty visitors array', async () => {
    const conversion = convertSourceToGraph(input, []);

    await expect(conversion).rejects.toThrow('Parser visitors not set');
  });
});
