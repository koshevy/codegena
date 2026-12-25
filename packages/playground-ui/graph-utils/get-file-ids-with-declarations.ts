import type { GraphPayloadNode } from '@codegena/graph-core';

export function getFileIdsWithDeclarations(
  nodes: GraphPayloadNode[],
): ReadonlySet<string> {
  return new Set(nodes.flatMap((node) => (
    node.data.kind === 'item' && node.parentId ? [node.parentId] : []
  )));
}
