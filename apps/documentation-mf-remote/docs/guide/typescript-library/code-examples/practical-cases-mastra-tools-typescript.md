```typescript
import { readFile } from 'node:fs/promises';

import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { GraphPayloadMiniSearch, VisitHistory } from '@codegena/graph-search-core';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

const graph = await convertSourceToGraph({
  sourceFileId: 'api.json',
  sourceText: await readFile('specs/api.json', 'utf8'),
  includeRedundantReferences: true,
}, [new TypescriptParserVisitor()]);

const search = new GraphPayloadMiniSearch(graph, new VisitHistory(graph, 'api'));

const declarations = new Map(graph.nodes.flatMap((node) => (
  node.data.kind === 'item'
    ? [[node.id, { file: node.parentId, code: node.data.text }] as const]
    : []
)));

export const findApiTypes = createTool({
  id: 'find-api-types',
  description: 'Find generated API types by words from an operation, schema or path',
  inputSchema: z.object({ query: z.string() }),
  execute: async ({ query }) => search.getSearchSuggestions(query).suggestions
    .filter(({ kind }) => kind === 'declaration')
    .map(({ nodeId, title }) => ({ id: nodeId, name: title })),
});

export const getApiType = createTool({
  id: 'get-api-type',
  description: 'Get a generated API type with its file and the types it uses',
  inputSchema: z.object({ id: z.string() }),
  execute: async ({ id }) => ({
    ...declarations.get(id),
    uses: graph.edges
      .filter(({ data, source }) => data.relation === 'reference' && source === id)
      .map(({ target }) => declarations.get(target)),
  }),
});
```
