import type {
  AbstractTransitiveNodeAnnotations,
  TransitiveNode,
} from '../transitive-node';

/**
 * Resolves annotations from anonymous schema branches without inheriting documentation
 * from named declarations.
 */
export function getInheritedAnnotations(
  transitiveNode: TransitiveNode,
  visited = new Set<TransitiveNode>(),
): AbstractTransitiveNodeAnnotations {
  if (visited.has(transitiveNode)) {
    return {};
  }

  visited.add(transitiveNode);

  const annotations: AbstractTransitiveNodeAnnotations = {
    ...transitiveNode.annotations,
  };

  const referredNodes = [
    ...transitiveNode.referredTransitiveNodes ?? [],
    ...(transitiveNode.type === 'reference' ? [transitiveNode.ref] : []),
  ];

  for (const referredNode of referredNodes) {
    if (referredNode.name || referredNode.suggestedName) {
      continue;
    }

    const inherited = getInheritedAnnotations(referredNode, visited);

    annotations.deprecated ??= inherited.deprecated;
    annotations.title ??= inherited.title;
    annotations.description ??= inherited.description;
    annotations.examples ??= inherited.examples;
  }

  return annotations;
}
