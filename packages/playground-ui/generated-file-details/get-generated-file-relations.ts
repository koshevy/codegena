import type { GraphPayloadEdge, GraphPayloadNode } from '@codegena/graph-core';
import { getFileId } from '@codegena/playground-ui/graph-utils';

export interface GeneratedFileRelations {
  import: ReadonlySet<string>;
  reference: ReadonlySet<string>;
}

function getConnectedFileIds(
  { source, target }: GraphPayloadEdge,
  nodesById: ReadonlyMap<string, GraphPayloadNode>,
): [string, string] | undefined {
  const sourceFileId = getFileId(nodesById.get(source));
  const targetFileId = getFileId(nodesById.get(target));
  const connectsFiles = sourceFileId && targetFileId && sourceFileId !== targetFileId;

  return connectsFiles ? [sourceFileId, targetFileId] : undefined;
}

/**
 * Indexes direct connections in both directions, using the owning files
 * for declaration edges.
 */
export function getGeneratedFileRelations(
  edges: GraphPayloadEdge[],
  nodesById: ReadonlyMap<string, GraphPayloadNode>,
): ReadonlyMap<string, GeneratedFileRelations> {
  const relationsByFileId = new Map<string, {
    import: Set<string>;
    reference: Set<string>;
  }>();

  function addRelation(
    fileId: string,
    relatedFileId: string,
    relation: keyof GeneratedFileRelations,
  ): void {
    const relations = relationsByFileId.get(fileId)
      ?? { import: new Set<string>(), reference: new Set<string>() };

    relations[relation].add(relatedFileId);
    relationsByFileId.set(fileId, relations);
  }

  edges.forEach((edge) => {
    const { relation } = edge.data;

    if (relation === 'placement') {
      return;
    }

    const fileIds = getConnectedFileIds(edge, nodesById);

    if (fileIds) {
      const [sourceFileId, targetFileId] = fileIds;

      addRelation(sourceFileId, targetFileId, relation);
      addRelation(targetFileId, sourceFileId, relation);
    }
  });

  return relationsByFileId;
}
