import { isHasRef } from '@codegena/oas3-core/json-schema';
import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';

import {
  isReconstructedObjectJsoncValue,
  type ReconstructedJsoncValue,
  type ReconstructedObjectJsoncValue,
} from '../../reconstruct-jsonc-value';
import { getLocalReferencePath } from '../oas3-utils/get-local-reference-path';

interface DiscriminatorValue {
  key: string;
  source: ReconstructedJsoncValue;
}

interface DiscriminatorMapping extends DiscriminatorValue {
  target: string;
}

export interface SomeOfDiscriminator {
  mappings: Partial<Record<string, DiscriminatorMapping[]>>;
  name: string;
  propertySource: ReconstructedJsoncValue;
  source: ReconstructedObjectJsoncValue;
}

export function readSomeOfDiscriminator(
  source: ReconstructedJsoncValue,
): SomeOfDiscriminator | undefined {
  if (!isReconstructedObjectJsoncValue(source)) {
    return undefined;
  }

  const propertySource = source.properties['propertyName'];
  const name = propertySource?.value;

  if (typeof name !== 'string' || name.length === 0) {
    return undefined;
  }

  const mapping = source.properties['mapping'];
  const entries = isReconstructedObjectJsoncValue(mapping)
    ? Object.entries(mapping.properties).flatMap((entry) => (
        readDiscriminatorMapping(entry)
      ))
    : [];

  return {
    mappings: Object.groupBy(entries, ({ target }) => target),
    name,
    propertySource,
    source,
  };
}

export function getDiscriminatorValues(
  { mappings, propertySource, source }: SomeOfDiscriminator,
  variant: TransitiveNode,
): DiscriminatorValue[] {
  const variantPointer = createJsonPointer(variant.source.jsonPath);
  const schema = variant.source.value;
  const reference = isHasRef(schema) ? schema.$ref : undefined;

  const variantMappings = mappings[variantPointer] ?? [];

  const referenceMappings = reference && reference !== variantPointer
    ? mappings[reference] ?? []
    : [];

  if (variantMappings.length || referenceMappings.length) {
    return [...variantMappings, ...referenceMappings];
  }

  const [root, section, component, ...nestedPath] = reference
    ? getLocalReferencePath(reference) ?? []
    : [];

  const hasComponentName = root === 'components'
    && section === 'schemas'
    && component !== undefined
    && nestedPath.length === 0;

  const explicitMapping = source.properties['mapping'];

  if (!hasComponentName
    || (isReconstructedObjectJsoncValue(explicitMapping)
      && Object.hasOwn(explicitMapping.properties, component))) {
    return [];
  }

  return [{ key: component, source: propertySource }];
}

function readDiscriminatorMapping(
  [key, source]: [string, ReconstructedJsoncValue],
): DiscriminatorMapping[] {
  if (typeof source.value !== 'string') {
    return [];
  }

  const target = /^[\w.-]+$/.test(source.value)
    ? createJsonPointer(['components', 'schemas', source.value])
    : source.value;

  return [{ key, source, target }];
}

function createJsonPointer(path: readonly string[]): string {
  return '#/' + path.map((part) => (
    part.replaceAll('~', '~0').replaceAll('/', '~1')
  )).join('/');
}
