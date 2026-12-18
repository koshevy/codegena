import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

import { redeclareInheritedProperty } from '../structure/redeclare-inherited-property';

/**
 * Gives a property that an allOf branch only marks as required the type that
 * the named bases declare for it.
 */
export function applyInheritedProperties(
  structure: StructureTransitiveNode,
  bases: TransitiveNode[],
): StructureTransitiveNode {
  const { properties } = structure;

  if (!properties || !bases.length) {
    return structure;
  }

  const structureWithBases: StructureTransitiveNode = {
    ...structure,
    referredTransitiveNodes: [
      ...structure.referredTransitiveNodes ?? [],
      ...bases,
    ],
  };

  return {
    ...structure,
    properties: Object.fromEntries(
      Object.entries(properties).map(([propertyName, property]) => [
        propertyName,
        redeclareInheritedProperty(structureWithBases, propertyName, property),
      ]),
    ),
  };
}
