import type { StructureTransitiveNode } from '../../transitive-node';

/** Keeps only the listed properties: the original structure describes the rest. */
export function createDependencyPart(
  original: StructureTransitiveNode,
  names: string[],
): StructureTransitiveNode {
  return {
    ...original,
    additionalProperties: undefined,
    annotations: undefined,
    defaultKeyPattern: undefined,
    properties: Object.fromEntries(
      Object.entries(original.properties ?? {})
        .filter(([name]) => names.includes(name))
        .map(([name, property]) => [name, { ...property, annotations: undefined }]),
    ),
    propertyPatterns: undefined,
    referredTransitiveNodes: undefined,
  };
}
