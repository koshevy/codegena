import type {
  CombinedTransitiveNode,
  IntersectionTransitiveNode,
  StructureTransitiveNode,
  TransitiveNode,
} from '../transitive-node';

export const dependentRequiredConstraintOption = 'dependentRequiredConstraint';

export function isDependentRequiredComposition(
  node: TransitiveNode,
): node is CombinedTransitiveNode {
  return (node.type === 'union' || node.type === 'intersection')
    && node.options?.[dependentRequiredConstraintOption] === true;
}

export function intersectDependencyConstraints(
  first: TransitiveNode,
  second: TransitiveNode,
): IntersectionTransitiveNode | undefined {
  const hasDependenciesOnFirst = isDependentRequiredComposition(first);

  if (!hasDependenciesOnFirst && !isDependentRequiredComposition(second)) {
    return undefined;
  }

  const parts = [first, second].flatMap((node) => (
    node.type === 'intersection' && isDependentRequiredComposition(node)
      ? node.referredTransitiveNodes ?? []
      : [node]
  ));

  return {
    isInline: true,
    isRequired: first.isRequired || second.isRequired,
    mixin: null,
    options: { [dependentRequiredConstraintOption]: true },
    referredTransitiveNodes: parts,
    source: hasDependenciesOnFirst ? first.source : second.source,
    type: 'intersection',
  };
}

/** A branch requiring a property cannot satisfy the negation of that property check. */
export function isImpossibleDependencySubtraction(
  original: StructureTransitiveNode,
  condition: StructureTransitiveNode,
  narrowedProperties: ReadonlyMap<string, TransitiveNode>,
): boolean {
  if (original.options?.[dependentRequiredConstraintOption] !== true
    || condition.additionalProperties !== undefined
    || condition.propertyPatterns?.length
  ) {
    return false;
  }

  const [name, ...otherNames] = Object.keys(condition.properties ?? {});

  return name !== undefined && otherNames.length === 0
    && original.properties?.[name]?.isRequired === true
    && narrowedProperties.get(name)?.isNever === true;
}

export function subtractCombinedStructure(
  node: CombinedTransitiveNode,
  subtract: (part: TransitiveNode) => TransitiveNode,
): CombinedTransitiveNode {
  const subtractStructure = (part: TransitiveNode): TransitiveNode => (
    part.type === 'structure' || isDependentRequiredComposition(part)
      ? subtract(part)
      : part
  );
  const mixin = node.mixin && subtractStructure(node.mixin);
  const variants = node.referredTransitiveNodes?.map((part) => subtractStructure(part));
  const referredTransitiveNodes = node.type === 'union'
    ? variants?.filter((part) => !part.isNever)
    : variants;
  const isImpossible = node.type === 'union'
    && (mixin?.isNever || referredTransitiveNodes?.length === 0);

  return {
    ...node,
    ...(isImpossible && { isNever: true }),
    mixin,
    referredTransitiveNodes,
  };
}
