import type { Logger } from '@codegena/oas3-core/logger';
import type {
  StringScalarTransitiveNode,
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

import {
  getDiscriminatorValues,
  type SomeOfDiscriminator,
} from './discriminator-mapping';
import {
  hasDiscriminatorStructure,
  hasDiscriminatorValue,
} from './discriminator-structure';
import { isReconstructedObjectJsoncValue } from '../../reconstruct-jsonc-value';

export function applyDiscriminator(
  variants: TransitiveNode[],
  discriminator: SomeOfDiscriminator,
  logger: Logger,
): void {
  variants.forEach((variant, index) => {
    const node = discriminateVariant(variant, discriminator, logger);

    // Other convertors can share the result's original member array.
    if (node !== variant && Object.hasOwn(variants, index)) {
      variants[index] = node;
    }
  });
}

function discriminateVariant(
  variant: TransitiveNode,
  discriminator: SomeOfDiscriminator,
  logger: Logger,
): TransitiveNode {
  const inlineStructure = variant.type === 'structure' && variant.isInline
    ? variant
    : undefined;

  const reference = variant.type === 'reference'
    && (variant.ref?.name || variant.ref?.suggestedName)
    ? variant
    : undefined;

  const { name, propertySource, source: discriminatorSource } = discriminator;
  const values = getDiscriminatorValues(discriminator, variant);
  const first = values[0];
  const keys = values.map(({ key }) => key);
  const target = inlineStructure ?? reference?.ref;
  const hasTag = Boolean(first) && hasDiscriminatorValue(target, name, keys);
  const label = `OpenAPI discriminator "${name}"`;
  const logContext = { node: variant.source.node };

  if (!hasTag && !hasDiscriminatorStructure(target)) {
    logger.warn(
      logContext,
      `${label} was ignored. Expected an inline object or named reference.`,
    );

    return variant;
  }

  if (!first) {
    logger.warn(
      logContext,
      `${label} was ignored because no discriminator value maps to the branch.`,
    );

    return variant;
  }

  if (hasTag || hasDiscriminatorValue(reference?.mixin, name, keys)) {
    return variant;
  }

  const properties = inlineStructure?.properties;
  const existingProperty = properties && Object.hasOwn(properties, name)
    ? properties[name]
    : undefined;

  const property: StringScalarTransitiveNode = {
    annotations: existingProperty?.annotations,
    associatedPropertyName: name,
    isExcludedFromResult: true,
    isInline: true,
    isReadOnly: existingProperty?.isReadOnly,
    isRequired: true,
    isWriteOnly: existingProperty?.isWriteOnly,
    rangeOfValues: keys,
    scalarType: 'string',
    // Implicit mappings share propertyName, while the renderer caches by source.
    source: first.source === propertySource ? variant.source : first.source,
    type: 'scalar',
  };

  // Use the branch's own object source to keep its tag out of other branches' caches.
  const structureSource = isReconstructedObjectJsoncValue(variant.source)
    ? variant.source
    : discriminatorSource;

  const structure: StructureTransitiveNode = inlineStructure ?? {
    isExcludedFromResult: true,
    isInline: true,
    source: structureSource,
    type: 'structure',
  };

  const taggedStructure = addDiscriminatorProperty(structure, name, property);

  if (inlineStructure) {
    return taggedStructure;
  }

  return {
    isExcludedFromResult: true,
    isInline: true,
    mixin: null,
    referredBy: variant.referredBy,
    referredTransitiveNodes: [variant, taggedStructure],
    source: variant.source,
    type: 'intersection',
  };
}

function addDiscriminatorProperty(
  structure: StructureTransitiveNode,
  name: string,
  property: StringScalarTransitiveNode,
): StructureTransitiveNode {
  const properties = { ...structure.properties, [name]: property };

  return {
    ...structure,
    nestedTransitiveNodes: [
      ...Object.values(properties),
      ...(structure.propertyPatterns ?? []).map(([, pattern]) => pattern),
    ],
    properties,
  };
}
