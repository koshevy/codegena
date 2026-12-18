import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

/** Resolves a property after recursive references have finished parsing. */
export function resolveInheritedProperty(
  transitiveNode: StructureTransitiveNode,
  propertyName: string,
): TransitiveNode | undefined {
  return findPropertyInNodes(
    transitiveNode.referredTransitiveNodes ?? [],
    propertyName,
    new Set([transitiveNode]),
  );
}

function findProperty(
  transitiveNode: TransitiveNode | null,
  propertyName: string,
  visited: Set<TransitiveNode>,
): TransitiveNode | undefined {
  if (!transitiveNode || visited.has(transitiveNode)) {
    return undefined;
  }

  visited.add(transitiveNode);

  if (transitiveNode.type === 'reference') {
    return findProperty(transitiveNode.mixin, propertyName, visited)
      ?? findProperty(transitiveNode.ref, propertyName, visited);
  }

  if (transitiveNode.type === 'intersection') {
    const parts = [
      transitiveNode.mixin,
      ...transitiveNode.referredTransitiveNodes ?? [],
    ];

    return findPropertyInNodes(parts, propertyName, visited);
  }

  if (transitiveNode.type !== 'structure') {
    return undefined;
  }

  const property = transitiveNode.properties?.[propertyName];

  const isTyped = property?.type !== 'unknown' || property.rangeOfValues;

  if (property && isTyped && !property.isFallbackType) {
    return property;
  }

  return findPropertyInNodes(
    transitiveNode.referredTransitiveNodes ?? [],
    propertyName,
    visited,
  );
}

function findPropertyInNodes(
  nodes: (TransitiveNode | null)[],
  propertyName: string,
  visited: Set<TransitiveNode>,
): TransitiveNode | undefined {
  return nodes.reduce<TransitiveNode | undefined>((result, node) => (
    result ?? findProperty(node, propertyName, visited)
  ), undefined);
}
