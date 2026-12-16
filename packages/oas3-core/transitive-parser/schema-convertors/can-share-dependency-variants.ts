import type { StructureTransitiveNode } from '../../transitive-node';

/** A property name and the names of the properties it requires. */
export type Dependency = [key: string, required: string[]];

/**
 * Variants of one union are exact only when each of them satisfies every other
 * dependency. Otherwise, a variant would allow a property without the ones it requires.
 */
export function canShareDependencyVariants(
  original: StructureTransitiveNode,
  dependencies: Dependency[],
): boolean {
  return dependencies.every(([key, required]) => {
    const present = new Set([key, ...required]);

    return dependencies.every(([, otherRequired]) => otherRequired.every((name) => (
      present.has(name) || original.properties?.[name]?.isRequired
    )));
  });
}
