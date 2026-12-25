import { getInheritedAnnotations } from './get-inherited-annotations';
import type {
  PropertyWrappingLogic,
  StructureTransitiveNode,
  TransitiveNode,
} from '../transitive-node';

const propertyAccessNotes = {
  readOnly: [
    'The schema marks this field `readOnly`.',
    'OpenAPI request variants omit it.',
  ].join(' '),
  writeOnly: [
    'The schema marks this field `writeOnly`.',
    'OpenAPI response variants omit it.',
  ].join(' '),
};

export function getPropertyAccessNotes(property: TransitiveNode): string[] {
  return [
    ...(property.isReadOnly ? [propertyAccessNotes.readOnly] : []),
    ...(property.isWriteOnly ? [propertyAccessNotes.writeOnly] : []),
  ];
}

function getMergedAccessDescription(
  property: TransitiveNode,
  inherited: TransitiveNode | undefined,
): string | undefined {
  const ownDescription = property.annotations?.description;
  const [root, componentSection] = property.source.jsonPath;

  if (!inherited || root !== 'components' || componentSection !== 'schemas') {
    return ownDescription;
  }

  const inheritedDescription = inherited.annotations?.description;
  const ownNotes = getPropertyAccessNotes(property);
  const inheritedNotes = getPropertyAccessNotes(inherited);
  const ownSections = ownDescription?.split('\n\n');
  const inheritedSections = inheritedDescription?.split('\n\n');

  const retainedNotes = Object.values(propertyAccessNotes).filter((note) => (
    (ownNotes.includes(note) && ownSections?.includes(note))
    || (inheritedNotes.includes(note) && inheritedSections?.includes(note))
  ));

  if (!retainedNotes.length) {
    return ownDescription;
  }

  const ownParagraphs = ownSections
    ?? getInheritedAnnotations(property).description?.split('\n\n')
    ?? [];

  const ownText = ownParagraphs.filter((paragraph) => !retainedNotes.includes(paragraph));

  if (ownText.length) {
    return [...ownText, ...retainedNotes].join('\n\n');
  }

  const inheritedParagraphs = inheritedSections
    ?? getInheritedAnnotations(inherited).description?.split('\n\n')
    ?? [];

  const inheritedText = inheritedParagraphs.filter((paragraph) => (
    !retainedNotes.includes(paragraph)
  ));

  return [...inheritedText, ...retainedNotes].join('\n\n');
}

/**
 * Carries access marks through a property redeclaration.
 */
export function inheritPropertyAccess(
  property: TransitiveNode,
  inherited: TransitiveNode | undefined,
): TransitiveNode {
  const hasInheritedReadOnly = inherited?.isReadOnly === true && !property.isReadOnly;
  const hasInheritedWriteOnly = inherited?.isWriteOnly === true && !property.isWriteOnly;

  const hasAccessMark = property.isReadOnly || property.isWriteOnly
    || hasInheritedReadOnly || hasInheritedWriteOnly;

  const description = hasAccessMark
    ? getMergedAccessDescription(property, inherited)
    : property.annotations?.description;

  const hasNewDescription = description !== property.annotations?.description;

  return hasInheritedReadOnly || hasInheritedWriteOnly || hasNewDescription
    ? {
        ...property,
        ...(hasInheritedReadOnly && { isReadOnly: true }),
        ...(hasInheritedWriteOnly && { isWriteOnly: true }),
        ...(hasNewDescription && {
          annotations: { ...property.annotations, description },
        }),
      }
    : property;
}

function mergeInheritedProperty(
  preferred: TransitiveNode | undefined,
  inherited: TransitiveNode,
): TransitiveNode {
  if (!preferred) {
    return inherited;
  }

  const property = inheritPropertyAccess(preferred, inherited);

  return inherited.isRequired && !property.isRequired
    ? { ...property, isRequired: true }
    : property;
}

/**
 * Collects named properties declared by structures and their object bases.
 */
export function collectStructureProperties(
  roots: readonly TransitiveNode[],
): Map<string, TransitiveNode> {
  const properties = new Map<string, TransitiveNode>();
  const visited = new Set<TransitiveNode>();

  const pending = roots.toReversed();

  while (pending.length > 0) {
    const node = pending.pop();

    if (!node || visited.has(node)) {
      continue;
    }

    visited.add(node);

    if (node.type === 'reference') {
      if (node.ref) {
        pending.push(node.ref);
      }

      if (node.mixin) {
        pending.push(node.mixin);
      }

      continue;
    }

    if (node.type === 'structure') {
      const entries = Object.entries(node.properties ?? {});

      for (const [name, property] of entries) {
        properties.set(name, mergeInheritedProperty(properties.get(name), property));
      }
    }

    if (node.type === 'structure' || node.type === 'intersection') {
      pending.push(...(node.referredTransitiveNodes ?? []).toReversed());
    }

    if (node.type === 'intersection' && node.mixin) {
      pending.push(node.mixin);
    }
  }

  return properties;
}

export function getStructurePropertyFlags(
  properties: readonly TransitiveNode[],
): Pick<StructureTransitiveNode, 'hasReadOnlyProperties' | 'hasWriteOnlyProperties'> {
  const hasReadOnlyProperties = properties.some((property) => property.isReadOnly);
  const hasWriteOnlyProperties = properties.some((property) => property.isWriteOnly);

  return {
    ...(hasReadOnlyProperties && { hasReadOnlyProperties }),
    ...(hasWriteOnlyProperties && { hasWriteOnlyProperties }),
  };
}

export function hasStructurePropertyAccess(
  node: StructureTransitiveNode,
  mode: PropertyWrappingLogic,
): boolean {
  const flag = mode === 'readOnly' ? 'hasReadOnlyProperties' : 'hasWriteOnlyProperties';

  return node[flag] === true;
}
