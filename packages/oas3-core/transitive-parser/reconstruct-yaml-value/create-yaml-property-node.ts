import type { Node } from 'jsonc-parser';
import { isNode, type Pair } from 'yaml';

export function createYamlPropertyNode(
  name: string,
  pair: Pair | undefined,
  value: Node,
  parent: Node,
): Node {
  const key = pair?.key;
  const [offset, end] = (isNode(key) && key.range) || [value.offset, value.offset];

  const keyNode: Node = {
    type: 'string',
    value: name,
    offset,
    length: end - offset,
  };

  const property: Node = {
    type: 'property',
    children: [keyNode, value],
    offset,
    length: value.offset + value.length - offset,
    parent,
  };

  Object.assign(keyNode, { parent: property });
  Object.assign(value, { parent: property });

  return property;
}
