import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

const maxDepth = 1024;

type StructurePredicate = (structure: StructureTransitiveNode) => boolean;

export function hasDiscriminatorValue(
  variant: TransitiveNode | null | undefined,
  name: string,
  values: readonly string[],
): boolean {
  return hasDiscriminatorStructure(variant, (structure) => (
    hasMatchingPropertyValue(structure, name, values)
  ));
}

export function hasDiscriminatorStructure(
  variant: TransitiveNode | null | undefined,
  isMatchingStructure?: StructurePredicate,
): boolean {
  const visited = new Set<TransitiveNode>();
  const requiresEveryAlternative = isMatchingStructure !== undefined;

  function hasMatchingStructure(
    node: TransitiveNode | null | undefined,
    depth: number,
  ): boolean {
    if (!node || depth >= maxDepth || visited.has(node)) {
      return false;
    }

    const isMatch = node.type === 'structure'
      && (!isMatchingStructure || isMatchingStructure(node));

    if (isMatch) {
      return true;
    }

    const hasMatchingChild = (child: TransitiveNode | null): boolean => (
      depth + 1 < maxDepth && hasMatchingStructure(child, depth + 1)
    );

    visited.add(node);

    const hasMatch = hasMatchingMember(node, hasMatchingChild, requiresEveryAlternative);

    // A shared node can satisfy more than one union alternative.
    if (requiresEveryAlternative) {
      visited.delete(node);
    }

    return hasMatch;
  }

  return hasMatchingStructure(variant, 0);
}

function hasMatchingPropertyValue(
  structure: StructureTransitiveNode,
  name: string,
  values: readonly string[],
): boolean {
  const { properties } = structure;

  if (!properties || !Object.hasOwn(properties, name)) {
    return false;
  }

  const literals = properties[name]?.rangeOfValues;
  const value = literals?.[0];

  return typeof value === 'string' && literals?.length === 1 && values.includes(value);
}

function hasMatchingMember(
  node: TransitiveNode,
  hasMatchingChild: (child: TransitiveNode | null) => boolean,
  requiresEveryAlternative: boolean,
): boolean {
  if (node.type === 'reference') {
    return hasMatchingChild(node.ref) || hasMatchingChild(node.mixin);
  }

  if (node.type === 'structure') {
    return node.referredTransitiveNodes?.some((member) => (
      hasMatchingChild(member)
    )) === true;
  }

  if (node.type !== 'union' && node.type !== 'intersection') {
    return false;
  }

  if (hasMatchingChild(node.mixin)) {
    return true;
  }

  const members = node.referredTransitiveNodes ?? [];

  return requiresEveryAlternative && node.type === 'union'
    ? members.length > 0 && members.every((member) => hasMatchingChild(member))
    : members.some((member) => hasMatchingChild(member));
}
