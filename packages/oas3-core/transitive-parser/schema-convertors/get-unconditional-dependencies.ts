import type { StructureTransitiveNode } from '../../transitive-node';

/**
 * Removed fields can neither trigger a dependency nor be required by one.
 */
export function excludeOmittedDependencies(
  dependencies: Record<string, string[]>,
  omittedNames?: readonly string[],
): Record<string, string[]> {
  if (!omittedNames?.length) {
    return dependencies;
  }

  const omitted = new Set(omittedNames);

  return Object.fromEntries(Object.entries(dependencies)
    .filter(([name]) => !omitted.has(name))
    .map(([name, targets]) => [name, targets.filter((key) => !omitted.has(key))]));
}

export function getUnconditionalDependencies(
  original: StructureTransitiveNode,
  dependencies: Record<string, string[]>,
): string[] {
  const properties = original.properties ?? {};
  const queue = Object.keys(properties).filter((name) => properties[name].isRequired);
  const initialCount = queue.length;
  const required = new Set(queue);
  let nextIndex = 0;

  while (nextIndex < queue.length) {
    const name = queue[nextIndex];
    const triggered = Object.hasOwn(dependencies, name) ? dependencies[name] : [];

    nextIndex += 1;

    for (const dependency of triggered) {
      if (required.has(dependency)) {
        continue;
      }

      required.add(dependency);
      queue.push(dependency);
    }
  }

  return queue.slice(initialCount);
}
