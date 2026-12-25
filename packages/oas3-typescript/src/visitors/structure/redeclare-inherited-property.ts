import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

import { resolveInheritedProperty } from './resolve-inherited-property';

/**
 * Replaces a property that is only listed in `required` with the inherited
 * one. Any other property is returned as is.
 */
export function redeclareInheritedProperty(
  transitiveNode: StructureTransitiveNode,
  propertyName: string,
  property: TransitiveNode,
): TransitiveNode {
  const inheritedProperty = property.isRequired
    && property.type === 'unknown'
    && !property.isNever
    && !property.rangeOfValues
    ? resolveInheritedProperty(transitiveNode, propertyName)
    : undefined;

  if (!inheritedProperty) {
    return property;
  }

  return {
    ...inheritedProperty,
    isRequired: true,
    options: {
      ...inheritedProperty.options,
      // A redeclaration must not reuse the base property's pending parse.
      transitiveNodeCacheKey: [
        'inherited',
        ...transitiveNode.source.jsonPath,
        propertyName,
      ].join('/'),
    },
  };
}
