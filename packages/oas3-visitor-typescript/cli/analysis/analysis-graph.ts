import type {
  GraphPayload, GraphPayloadEdge, GraphPayloadItemNode, GraphPayloadLog,
} from '@codegena/graph-core';
import { stripVTControlCharacters } from 'node:util';

import type { AnalysisDiagnostic, AnalysisGraph } from './analysis-graph-schema';

function mapLogToDiagnostic(log: GraphPayloadLog): AnalysisDiagnostic {
  const [message] = stripVTControlCharacters(log.message).split('\nEncountered at:');

  return { level: log.level, message: message.trim(), source: log.jsoncNode };
}

function mapItemToDeclaration(
  { id, parentId, data }: GraphPayloadItemNode,
  logIds: ReadonlyMap<GraphPayloadLog, number>,
): AnalysisGraph['declarations'][number] {
  return {
    id,
    name: data.identifierName,
    file: parentId,
    type: data.declarationType,
    source: data.sourceLocation,
    diagnosticIds: data.logs.flatMap((log) => logIds.get(log) ?? []),
  };
}

function relations(
  edges: GraphPayloadEdge[],
  relation: 'import' | 'reference',
): AnalysisGraph['imports'] {
  return edges.filter(({ data }) => data.relation === relation)
    .map(({ source, target }) => [source, target]);
}

/**
 * Store the information used by CLI queries. Generated source and compiler ASTs
 * can be discarded after graph-core resolves declaration references.
 */
export function toAnalysisGraph(graph: GraphPayload): AnalysisGraph {
  const logIds = new Map(graph.logs.map((log, index) => [log, index]));

  return {
    files: graph.nodes.filter(({ data }) => data.kind === 'group').map(({ id }) => id),
    declarations: graph.nodes.filter((node): node is GraphPayloadItemNode => (
      'extent' in node
    )).map((node) => mapItemToDeclaration(node, logIds)),
    imports: relations(graph.edges, 'import'),
    references: relations(graph.edges, 'reference'),
    diagnostics: graph.logs.map((log) => mapLogToDiagnostic(log)),
  };
}
