import type {
  GraphPayloadGroupNode,
  GraphPayloadItemNode,
  GraphPayloadItemNodeData,
} from '@codegena/graph-core';
import type { Node } from '@xyflow/react';

import { createItemNodes, datatypeNodeHeight } from './create-item-nodes';
import type { FileFlowNodeData } from '../file-flow-node-data';

const fileWidth = 360;
const emptyFileHeight = 80;
const barrelFileHeight = 100;
const fileBottomPadding = 16;

const stringOrComment = (
  /"[^"\r\n]*"|'[^'\r\n]*'|\/\/[^\r\n]*|\/\*[^*]*(?:\*(?!\/)[^*]*)*\*\//g
);
// The sticky flag stops the replacement at the first non-reexport statement.
const barrelReexport = (
  /\s*export\b\s*(?:type\b\s*)?(?:\{[^}]*\}|\*(?:\s*as\s+[\w$]+)?)\s*from\s*""\s*;?/gy
);

function isBarrelSource(text: string): boolean {
  const source = text.replaceAll(stringOrComment, (part) => (
    part.startsWith('/') ? ' ' : '""'
  )).trim();

  return source.length > 0 && source.replaceAll(barrelReexport, '') === '';
}

export function mapGroupToFile(
  group: GraphPayloadGroupNode,
  declarations: GraphPayloadItemNode[],
): {
  file: Node<FileFlowNodeData>;
  items: Node<GraphPayloadItemNodeData>[];
} {
  const items = createItemNodes(declarations);
  const lastItem = items.at(-1);
  const isBarrel = lastItem === undefined && isBarrelSource(group.data.text);

  const emptyHeight = isBarrel ? barrelFileHeight : emptyFileHeight;
  const height = lastItem
    ? lastItem.position.y + datatypeNodeHeight + fileBottomPadding
    : emptyHeight;

  return {
    file: {
      ariaLabel: `${group.data.fileName} generated file`,
      data: { ...group.data, isBarrel },
      draggable: false,
      id: group.id,
      initialHeight: height,
      initialWidth: fileWidth,
      position: { x: 0, y: 0 },
      style: { height, width: fileWidth },
      type: 'file',
    },
    items,
  };
}
