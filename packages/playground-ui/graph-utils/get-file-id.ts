import type { GraphPayloadNode } from '@codegena/graph-core';

/**
 * Returns the generated file ID for a file or a declaration it contains.
 */
export function getFileId(node?: GraphPayloadNode): string | undefined {
  if (node?.data.kind === 'item') {
    return node.parentId;
  }

  if (node?.data.kind === 'group') {
    return node.id;
  }

  return undefined;
}
