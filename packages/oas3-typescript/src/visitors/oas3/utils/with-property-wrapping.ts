import type {
  PropertyWrappingLogic,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import {
  collectStructureProperties,
  hasStructurePropertyAccess,
} from '@codegena/oas3-core/transitive-utils';

import {
  getOmittedPropertyNames,
  isPropertyOmitted,
  omitStructureProperties,
  resolvePropertyProjectionTarget,
} from '../../structure';

// Each direction shares variants across operations using the same parsed schema.
const projections = {
  readOnly: new WeakMap<TransitiveNode, TransitiveNode>(),
  writeOnly: new WeakMap<TransitiveNode, TransitiveNode>(),
};

// A body uses the projected type, while the operation's Lib namespace
// still exposes the original components.
// Reference visitors copy nodes but retain the variant's options.
const sourceSchemas = new WeakMap<Record<string, unknown>, TransitiveNode>();

export function getSourceSchema(node: TransitiveNode): TransitiveNode | undefined {
  return node.options && sourceSchemas.get(node.options);
}

export function withPropertyWrapping(
  node: TransitiveNode,
  mode: PropertyWrappingLogic,
): TransitiveNode {
  const target = resolvePropertyProjectionTarget(node);
  const cache = projections[mode];
  const result = cache.get(target) ?? projectSchema(target, mode);

  if (result === target) {
    return node;
  }

  const isInline = (target === node || (node.type === 'reference' && !!node.mixin))
    && node.isInline;

  const body = result.isInline === isInline ? result : { ...result, isInline };

  if (body.options && !('applyingWrappingLogic' in body)) {
    sourceSchemas.set(body.options, target);
  }

  return body;
}

function projectSchema(
  root: TransitiveNode,
  mode: PropertyWrappingLogic,
): TransitiveNode {
  const cache = projections[mode];
  const parents = new Map<TransitiveNode, TransitiveNode[]>([[root, []]]);
  const pending = [root];
  const affected = new Set<TransitiveNode>();

  while (pending.length) {
    const node = pending.pop();

    if (!node) {
      break;
    }

    if (node.type === 'structure' && hasStructurePropertyAccess(node, mode)) {
      affected.add(node);
    }

    for (const child of schemaChildren(node)) {
      const cached = cache.get(child);
      const consumers = parents.get(child);

      if (cached) {
        if (cached !== child) {
          affected.add(node);
        }
      }
      else if (consumers) {
        consumers.push(node);
      }
      else {
        parents.set(child, [node]);
        pending.push(child);
      }
    }
  }

  // Walk back from marked fields. A cycle may close before we encounter
  // the field that makes every model in that cycle directional.
  for (const node of affected) {
    parents.get(node)?.forEach((parent) => affected.add(parent));
  }

  const isAffected = (node: TransitiveNode): boolean => (
    affected.has(node) || (cache.has(node) && cache.get(node) !== node)
  );

  // Allocate all variants before linking them so recursive edges resolve
  // to the same named declaration, including through arrays and aliases.
  for (const node of parents.keys()) {
    cache.set(node, affected.has(node) ? createVariant(node, mode, isAffected) : node);
  }

  const project = (node: TransitiveNode): TransitiveNode => cache.get(node) ?? node;

  for (const node of affected) {
    const variant = project(node);

    if (!('applyingWrappingLogic' in variant && variant.applyingWrappingLogic)) {
      projectChildren(variant, project);
    }
  }

  return project(root);
}

function* schemaChildren(node: TransitiveNode): Iterable<TransitiveNode> {
  yield* node.nestedTransitiveNodes ?? [];
  yield* node.referredTransitiveNodes ?? [];

  if (node.type === 'reference') {
    yield node.ref;
  }

  if ('mixin' in node && node.mixin) {
    yield node.mixin;
  }

  if (node.type === 'structure' && node.additionalProperties) {
    yield node.additionalProperties;
  }

  if (node.type === 'conditional') {
    if (typeof node.condition !== 'string') {
      yield node.condition;
    }

    if (node.positiveResult) {
      yield node.positiveResult;
    }

    if (node.negativeResult) {
      yield node.negativeResult;
    }
  }
}

function createVariant(
  node: TransitiveNode,
  mode: PropertyWrappingLogic,
  isAffected: (node: TransitiveNode) => boolean,
): TransitiveNode {
  // Keep the existing Omit alias when only top-level fields change.
  if (node.type === 'structure' || node.type === 'intersection') {
    const hasBases = node.type === 'intersection'
      || node.referredTransitiveNodes?.length;

    const properties = hasBases ? collectStructureProperties([node]) : undefined;

    const children = properties?.values() ?? (node.nestedTransitiveNodes ?? []).values();

    const hasNested = children.some((child) => (
      !isPropertyOmitted(child, mode) && isAffected(child)
    )) || (node.type === 'structure' && node.additionalProperties
      && isAffected(node.additionalProperties));

    if (!hasNested) {
      if (node.type === 'structure' && hasStructurePropertyAccess(node, mode)) {
        return { ...node, applyingWrappingLogic: mode };
      }

      if (node.type === 'intersection') {
        const projectedPropertyNames = getOmittedPropertyNames(node, mode, properties);

        if (projectedPropertyNames.length) {
          return { ...node, applyingWrappingLogic: mode, projectedPropertyNames };
        }
      }
    }
  }

  const filtered = node.type === 'structure' && hasStructurePropertyAccess(node, mode)
    ? omitStructureProperties(node, (_, property) => isPropertyOmitted(property, mode))
    : node;

  const name = node.name ?? node.suggestedName;
  const suffix = mode === 'readOnly' ? 'Writable' : 'Readable';
  const key = node.options?.['transitiveNodeCacheKey'];

  return {
    ...filtered,
    ...(!node.isInline && name && { name: `${name}${suffix}` }),
    options: { ...node.options, transitiveNodeCacheKey: `${String(key ?? '')}:${mode}` },
  };
}

function projectChildren(
  node: TransitiveNode,
  project: (child: TransitiveNode) => TransitiveNode,
): void {
  if (node.type === 'unknown' || node.type === 'scalar') {
    return;
  }

  node.referredTransitiveNodes &&= node.referredTransitiveNodes.map(
    (part) => project(part),
  );
  node.nestedTransitiveNodes &&= node.nestedTransitiveNodes.map(
    (child) => project(child),
  );

  if ('mixin' in node) {
    node.mixin &&= project(node.mixin);
  }

  if (node.type === 'reference') {
    node.ref = project(node.ref);
  }
  else if (node.type === 'structure') {
    node.properties &&= Object.fromEntries(
      Object.entries(node.properties).map(([key, value]) => [key, project(value)]),
    );

    node.additionalProperties &&= project(node.additionalProperties);
    node.propertyPatterns = node.propertyPatterns?.map(([pattern, value]) => (
      [pattern, project(value)]
    ));
  }
  else if (node.type === 'array') {
    node.itemsInCommon &&= project(node.itemsInCommon);
    node.itemsTuple = node.itemsTuple?.map((item) => project(item));
    node.restItemsInTuple &&= project(node.restItemsInTuple);
  }
  else if (node.type === 'conditional') {
    if (typeof node.condition !== 'string') {
      node.condition = project(node.condition);
    }

    node.positiveResult &&= project(node.positiveResult);
    node.negativeResult &&= project(node.negativeResult);
  }
}
