import type { GraphPayload, GraphPayloadNode } from '@codegena/graph-core';

/**
 * Returns the unique ancestor directories of the given nodes, with parents first.
 */
export function getAncestorDirectoryIds(
  graph: GraphPayload,
  nodeIds: readonly string[],
): string[] {
  const nodesById = new Map(graph.nodes.map((node) => [node.id, node]));
  const directoryIds = new Set<string>();

  function collectAncestors(node?: GraphPayloadNode): void {
    const parentId = node?.parentId;

    if (!parentId || directoryIds.has(parentId)) {
      return;
    }

    const parent = nodesById.get(parentId);

    if (!parent) {
      return;
    }

    collectAncestors(parent);

    if (parent.data.kind === 'directory') {
      directoryIds.add(parentId);
    }
  }

  nodeIds.forEach((id) => collectAncestors(nodesById.get(id)));

  return [...directoryIds];
}
