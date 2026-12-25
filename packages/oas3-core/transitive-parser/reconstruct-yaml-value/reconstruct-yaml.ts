import type { Node } from 'jsonc-parser';
import isPlainObject from 'lodash/isPlainObject';
import {
  type DocumentOptions,
  isMap,
  isNode,
  isSeq,
  type Node as YamlNode,
  type Pair,
  parseDocument,
  type ParseOptions,
  type SchemaOptions,
  type ToJSOptions,
} from 'yaml';

import { createYamlPropertyNode } from './create-yaml-property-node';
import { createYamlSourceLookup } from './yaml-source-nodes';
import type {
  ReconstructedArrayJsoncValue,
  ReconstructedJsoncValue,
  ReconstructedObjectJsoncValue,
  ReconstructedScalarJsoncValue,
} from '../reconstruct-jsonc-value';
import { getNodeErrorText } from '../utils';

export type ReconstructYamlOptions = ParseOptions & DocumentOptions
  & SchemaOptions & ToJSOptions & {
    rejectCycles?: boolean;
  };

interface YamlReconstructionContext extends ReturnType<typeof createYamlSourceLookup> {
  getOriginalFileContent: () => string;
  sourceFileId: string;
  active: WeakMap<object, ReconstructedObjectJsoncValue | ReconstructedArrayJsoncValue>;
  jsonEntries: string[];
  rejectCycles: boolean;
}

function isYamlRecord(value: unknown): value is Record<string, unknown> {
  return isPlainObject(value);
}

function getNonArrayNodeType(value: unknown): Node['type'] {
  switch (typeof value) {
    case 'string':
      return 'string';
    case 'boolean':
      return 'boolean';
    case 'number':
      return 'number';
    default:
      if (value === null || value === undefined) {
        return 'null';
      }

      return 'object';
  }
}

function reconstructYamlArray(
  values: unknown[],
  source: YamlNode | undefined,
  scalar: ReconstructedScalarJsoncValue,
  context: YamlReconstructionContext,
): ReconstructedArrayJsoncValue {
  const children: Node[] = [];
  const array: ReconstructedArrayJsoncValue = {
    ...scalar,
    node: { ...scalar.node, children },
    items: [],
    value: values,
  };

  // Cyclic aliases share the array registered before its children are reconstructed.
  array.items.length = values.length;
  children.length = values.length;
  context.active.set(values, array);

  const target = source && context.resolveAlias(source);
  const items = isSeq(target) ? target.items : [];

  values.forEach(function attachItem(entry, index) {
    const item = items[index];
    const itemSource = isNode(item) ? item : source;
    const jsonPath = [...scalar.jsonPath, String(index)];

    const child = reconstructYamlValue(entry, itemSource, jsonPath, context);

    array.items[index] = child;
    children[index] = Object.assign(child.node, { parent: array.node });
  });

  context.active.delete(values);

  return array;
}

function getYamlPropertySource(pair: Pair | undefined): YamlNode | undefined {
  const value = pair?.value;

  if (isNode(value)) {
    return value;
  }

  const key = pair?.key;

  return isNode(key) ? key : undefined;
}

function reconstructYamlObject(
  record: Record<string, unknown>,
  source: YamlNode | undefined,
  scalar: ReconstructedScalarJsoncValue,
  context: YamlReconstructionContext,
): ReconstructedObjectJsoncValue {
  const properties: ReconstructedObjectJsoncValue['properties'] = Object.create(null);
  const children: Node[] = [];
  const reconstructed: ReconstructedObjectJsoncValue = {
    ...scalar,
    node: { ...scalar.node, children },
    properties,
    value: record,
  };

  context.active.set(record, reconstructed);

  const target = source && context.resolveAlias(source);
  const sources = isMap(target) ? context.getPropertySources(target) : undefined;

  Object.entries(record).forEach(function attachProperty([key, entry]) {
    const pair = sources?.get(key);
    const propertySource = getYamlPropertySource(pair) ?? source;
    const property = reconstructYamlValue(
      entry,
      propertySource,
      [...scalar.jsonPath, key],
      context,
    );

    children.push(createYamlPropertyNode(key, pair, property.node, reconstructed.node));

    Object.defineProperty(properties, key, {
      configurable: true,
      enumerable: true,
      value: property,
      writable: true,
    });
  });

  context.active.delete(record);

  return reconstructed;
}

function reconstructYamlValue(
  value: unknown,
  source: YamlNode | undefined,
  jsonPath: string[],
  context: YamlReconstructionContext,
): ReconstructedJsoncValue {
  const [offset, end] = source?.range ?? [0, 0];
  const isArray = Array.isArray(value);
  const type = isArray ? 'array' : getNonArrayNodeType(value);
  const node: Node = { type, offset, length: end - offset };
  const scalar: ReconstructedScalarJsoncValue = {
    getOriginalFileContent: context.getOriginalFileContent,
    jsonPath,
    node,
    sourceFileId: context.sourceFileId,
    value,
  };

  if (jsonPath.length) {
    context.jsonEntries.push(jsonPath.join('.'));
  }

  if (!isArray && !isYamlRecord(value)) {
    return { ...scalar, node: { ...node, value } };
  }

  const active = context.active.get(value);

  if (active) {
    if (context.rejectCycles) {
      throw new TypeError([
        'Cyclic YAML aliases cannot be converted. Use $ref for recursive schemas.',
        getNodeErrorText(context.getOriginalFileContent(), node, context.sourceFileId),
      ].join('\n'));
    }

    return { ...active, node, jsonPath };
  }

  if (isArray) {
    return reconstructYamlArray(value, source, scalar, context);
  }

  return reconstructYamlObject(value, source, scalar, context);
}

/**
 * Reconstructs a single YAML document with locations in the original text.
 * YAML controls value resolution, including aliases, merges, and custom tags.
 * Native values outside JSON remain intact. Values introduced by a custom tag,
 * reviver, or complex mapping key can use their enclosing syntax for location.
 */
export function reconstructYaml(
  sourceText: string,
  sourceFileId: string,
  options: ReconstructYamlOptions = {},
): ReconstructedJsoncValue {
  const document = parseDocument(sourceText, { merge: true, ...options });
  const [error] = document.errors;

  if (error) {
    throw error;
  }

  const value: unknown = document.toJS(options);

  const context: YamlReconstructionContext = {
    ...createYamlSourceLookup(document),
    getOriginalFileContent: () => sourceText,
    sourceFileId,
    active: new WeakMap(),
    jsonEntries: [],
    rejectCycles: options.rejectCycles ?? false,
  };

  const result = reconstructYamlValue(value, document.contents ?? undefined, [], context);

  return 'properties' in result || 'items' in result
    ? { ...result, jsonEntries: context.jsonEntries }
    : result;
}
