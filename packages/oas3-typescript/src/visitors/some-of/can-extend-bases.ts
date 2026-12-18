import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

type Properties = Map<string, TransitiveNode>;

/**
 * Checks that an interface with the own properties can extend the bases.
 * TypeScript rejects `extends` for unions, and for a property that is declared
 * twice with different types, so such schemas stay intersections.
 */
export function canExtendBases(
  structure: StructureTransitiveNode,
  bases: TransitiveNode[],
): boolean {
  if (!bases.length || !isPlainStructure(structure)) {
    return false;
  }

  const baseProperties = collectCommonProperties(bases, new Set());

  return baseProperties !== null
    && Object.entries(structure.properties ?? {}).every(([name, property]) => (
      !baseProperties.has(name)
      || (property.isRequired && isUntyped(property))
    ));
}

function isUntyped(property: TransitiveNode): boolean {
  return property.type === 'unknown'
    && !property.isNever
    && !property.rangeOfValues;
}

function isPlainStructure(structure: StructureTransitiveNode): boolean {
  return !structure.additionalProperties
    && !structure.propertyPatterns?.length
    && !structure.defaultKeyPattern
    && !hasExtraConstraints(structure);
}

function hasExtraConstraints(node: TransitiveNode): boolean {
  return Boolean(
    node.combinedValueTuple
    || node.isFallbackType
    || node.isNever
    || node.isNullable
    || node.not?.length
    || node.rangeOfValues,
  );
}

function collectCommonProperties(
  nodes: TransitiveNode[],
  ancestors: Set<TransitiveNode>,
): Properties | null {
  return nodes.reduce<Properties | null>((result, node) => {
    const properties = result && collectProperties(node, ancestors);

    if (!result || !properties) {
      return null;
    }

    const hasConflict = [...properties].some(([name, property]) => (
      result.has(name) && result.get(name) !== property
    ));

    return hasConflict ? null : new Map([...result, ...properties]);
  }, new Map());
}

/** Returns `null` when an interface cannot extend the type of the node. */
function collectProperties(
  node: TransitiveNode,
  ancestors: Set<TransitiveNode>,
): Properties | null {
  if (ancestors.has(node) || hasExtraConstraints(node)) {
    return null;
  }

  const nestedAncestors = new Set([...ancestors, node]);

  if (node.type === 'reference') {
    return collectCommonProperties(
      node.mixin ? [node.ref, node.mixin] : [node.ref],
      nestedAncestors,
    );
  }

  if (node.type === 'intersection') {
    return collectOwnAndInherited(
      node.mixin ? [node.mixin] : [],
      node.referredTransitiveNodes ?? [],
      nestedAncestors,
    );
  }

  if (node.type !== 'structure' || !isPlainStructure(node)) {
    return null;
  }

  const inherited = collectCommonProperties(
    node.referredTransitiveNodes ?? [],
    nestedAncestors,
  );

  return inherited
    && new Map([...inherited, ...Object.entries(node.properties ?? {})]);
}

function collectOwnAndInherited(
  ownNodes: TransitiveNode[],
  baseNodes: TransitiveNode[],
  ancestors: Set<TransitiveNode>,
): Properties | null {
  const parts = [...baseNodes, ...ownNodes].map((node) => (
    collectProperties(node, ancestors)
  ));

  return parts.reduce<Properties | null>((result, properties) => (
    result && properties && new Map([...result, ...properties])
  ), new Map());
}
