import type { GraphPayload, GraphPayloadNode } from '@codegena/graph-core';

const shapes = { directory: 'folder', group: 'note', item: 'ellipse' } as const;

function formatNode(node: GraphPayloadNode): string {
  const id = JSON.stringify(node.id);
  const label = JSON.stringify(node.data.label);
  const shape = shapes[node.data.kind];
  const declaration = `  ${id} [label=${label}, shape=${shape}];`;

  if (!('extent' in node)) {
    return declaration;
  }

  const parent = JSON.stringify(node.parentId);

  return `${declaration}\n  ${parent} -> ${id} [label="declares", style=dashed];`;
}

export function formatGraphviz({ nodes, edges }: GraphPayload): string {
  const links = edges.map(({ source, target, data }) => (
    `  ${JSON.stringify(source)} -> ${JSON.stringify(target)} [label="${data.relation}"];`
  ));

  return [
    'digraph Codegena {', ...nodes.map((node) => formatNode(node)), ...links, '}',
  ].join('\n');
}
