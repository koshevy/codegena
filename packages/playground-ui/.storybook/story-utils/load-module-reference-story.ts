import type { GraphPayloadNode } from '@codegena/graph-core';
import { convertFixtureToGraph } from '@codegena/graph-core/testing-utils';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';

function mapAccountFileWithExternalReferences(node: GraphPayloadNode): GraphPayloadNode {
  if (!('type' in node) || node.type !== 'default') {
    return node;
  }

  if (node.data.fileName !== 'account.ts') {
    return node;
  }

  return {
    ...node,
    data: {
      ...node.data,
      text: [
        node.data.text,
        'import type { Status as AccountStatus } from \'./status.js\';',
        [
          'export type { ValidateFunction } from \'ajv\';',
          'export type { ParseResult } from \'@babel/parser/typings/babel-parser\';',
        ].join(' '),
      ].join('\n'),
    },
  };
}

export async function loadModuleReferenceStory(): Promise<
  Awaited<ReturnType<typeof convertFixtureToGraph>>
> {
  const result = await convertFixtureToGraph(
    'account.schema.jsonc',
    [new TypescriptParserVisitor()],
  );

  return {
    ...result,
    graph: {
      ...result.graph,
      nodes: result.graph.nodes.map((node) => mapAccountFileWithExternalReferences(node)),
    },
  };
}
