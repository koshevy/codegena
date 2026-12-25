import type { GraphPayload } from '@codegena/graph-core';
import {
  convertSourceToGraph,
  type ConvertSourceToGraphProps,
} from '@codegena/graph-core/conversion';
import type { UltimateParserVisitor } from '@codegena/oas3-core/ultimate-parser';

import { fetchFixtureText } from './fetch-fixture-text';

export interface ConvertedFixtureGraph {
  graph: GraphPayload;
  sourceSchemaText: string;
}

export async function convertFixtureToGraph(
  fixtureName: string,
  visitors: UltimateParserVisitor[],
  mode: ConvertSourceToGraphProps['mode'] = 'separateFiles',
): Promise<ConvertedFixtureGraph> {
  const sourceSchemaText = await fetchFixtureText(fixtureName, '/fixtures');
  const graph = await convertSourceToGraph({
    mode,
    sourceFileId: fixtureName,
    sourceText: sourceSchemaText,
  }, visitors);

  return { graph, sourceSchemaText };
}
