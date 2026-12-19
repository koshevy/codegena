import { intersectRangeOfValues } from './intersect-range-of-values';
import {
  mergeStructureAdditionalProperties,
} from './merge-structure-additional-properties';
import { mergeStructurePatterns } from './merge-structure-patterns';
import {
  collectStructureProperties,
  getStructurePropertyFlags,
  inheritPropertyAccess,
} from './structure-property-access';
import type { StructureTransitiveNode, TransitiveNode } from '../transitive-node';

export function addStructureTransitiveNodes(
  first: StructureTransitiveNode,
  second: StructureTransitiveNode,
  addStructureProperty: (first: TransitiveNode, second: TransitiveNode) => TransitiveNode,
): StructureTransitiveNode {
  const propertiesByName = Object.entries(second.properties ?? {}).reduce(
    (result, [propertyName, secondProperty]) => {
      const firstProperty = result.get(propertyName);

      result.set(propertyName, firstProperty
        ? addStructureProperty(firstProperty, secondProperty)
        : secondProperty);

      return result;
    },
    new Map<string, TransitiveNode>(Object.entries(first.properties ?? {})),
  );

  const rangeOfValues = intersectRangeOfValues(first, second);

  const { defaultKeyPattern, propertyPatterns } = mergeStructurePatterns(
    first,
    second,
    addStructureProperty,
  );

  const additionalProperties = mergeStructureAdditionalProperties(
    first,
    second,
    addStructureProperty,
  );

  const referredTransitiveNodes = [...new Set([
    ...(first.referredTransitiveNodes ?? []),
    ...(second.referredTransitiveNodes ?? []),
  ])];

  const inheritedProperties = collectStructureProperties(referredTransitiveNodes);

  const omitted = new Set([
    ...first.omittedPropertyNames ?? [],
    ...second.omittedPropertyNames ?? [],
  ]);

  const properties = Object.fromEntries([...propertiesByName]
    .filter(([name]) => !omitted.has(name))
    .map(([name, property]) => [
      name,
      inheritPropertyAccess(property, inheritedProperties.get(name)),
    ]));

  const propertyNodes = Object.values(properties);

  return {
    ...first,
    ...getStructurePropertyFlags([...propertyNodes, ...inheritedProperties.values()]),
    ...(referredTransitiveNodes.length && { referredTransitiveNodes }),
    additionalProperties,
    defaultKeyPattern,
    isNever: first.isNever
      || second.isNever
      || rangeOfValues?.length === 0,
    nestedTransitiveNodes: [
      ...propertyNodes,
      ...(propertyPatterns ?? []).map(([, node]) => node),
    ],
    ...(omitted.size && { omittedPropertyNames: [...omitted] }),
    properties,
    propertyPatterns,
    rangeOfValues,
  };
}
