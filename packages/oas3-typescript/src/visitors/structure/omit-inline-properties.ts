import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import {
  collectStructureProperties,
  hasStructurePropertyAccess,
} from '@codegena/oas3-core/transitive-utils';

import { isPropertyOmitted } from './create-property-omission';

export function omitInlineProperties(
  node: StructureTransitiveNode,
): StructureTransitiveNode {
  const mode = node.applyingWrappingLogic;
  const hasProjection = mode && hasStructurePropertyAccess(node, mode);

  const hasOverrides = node.omittedPropertyNames?.length
    && node.referredTransitiveNodes?.length;

  if (!node.isInline || (!hasProjection && !hasOverrides)) {
    return node;
  }

  const omitted = new Set(node.omittedPropertyNames);

  return omitStructureProperties(node, (name, property) => (
    omitted.has(name) || (!!mode && isPropertyOmitted(property, mode))
  ));
}

export function isEmptyStructure(node: StructureTransitiveNode): boolean {
  return !Object.keys(node.properties ?? {}).length
    && !node.referredTransitiveNodes?.length
    && !node.additionalProperties
    && !node.propertyPatterns?.length;
}

export function omitStructureProperties(
  node: StructureTransitiveNode,
  shouldOmit: (name: string, property: TransitiveNode) => boolean,
): StructureTransitiveNode {
  const properties = collectStructureProperties([node]);
  const retained = [...properties]
    .filter(([name, property]) => !shouldOmit(name, property));

  if (retained.length === properties.size && !node.omittedPropertyNames?.length) {
    return node;
  }

  return {
    ...node,
    properties: Object.fromEntries(retained),
    referredTransitiveNodes: undefined,
  };
}
