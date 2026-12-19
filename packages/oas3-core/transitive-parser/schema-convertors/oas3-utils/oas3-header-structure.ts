import type { Logger } from '@codegena/oas3-core/logger';
import {
  isHeaderParameter,
  isReferenceObject,
} from '@codegena/oas3-core/oas3';
import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import isEqual from 'lodash/isEqual';

import { getLocalReferencePath } from './get-local-reference-path';
import {
  getAccessContext,
  shouldOmitOas3Property,
} from './oas3-direct-property-access';
import {
  getStructurePropertyFlags,
  inheritPropertyAccess,
} from '../../../transitive-utils';
import type { ActiveJsoncTree } from '../../active-jsonc-tree';
import { isReconstructedObjectJsoncValue } from '../../reconstruct-jsonc-value';

export interface Oas3HeaderStructureProps {
  headersPath: string[];
  jsoncTree: ActiveJsoncTree;
  logger: Logger;
  processSchema: (path: string[]) => TransitiveNode | null;
}

/**
 * Converts a Header Object map while preserving each header's JSONC source.
 */
export function createOas3HeaderStructure({
  headersPath,
  jsoncTree,
  logger,
  processSchema,
}: Oas3HeaderStructureProps): StructureTransitiveNode | null {
  const headers = jsoncTree.getData(headersPath);
  const source = jsoncTree.getReconstructedJsonc(headersPath);

  if (typeof headers !== 'object'
    || !headers
    || Array.isArray(headers)
    || !isReconstructedObjectJsoncValue(source)
  ) {
    logger.warn(
      { node: jsoncTree.getNode(headersPath), path: headersPath },
      'Skipped malformed OpenAPI headers map.',
    );

    return null;
  }

  const context = getAccessContext(jsoncTree, headersPath);
  const entries = new Map<string, TransitiveNode>();

  for (const [name, header] of Object.entries(headers)) {
    const referencePath = isReferenceObject(header)
      ? getLocalReferencePath(header.$ref)
      : null;

    const resolvedHeader = referencePath
      ? jsoncTree.getData(referencePath)
      : header;

    const headerPath = referencePath ?? [...headersPath, name];

    if (!isHeaderParameter(resolvedHeader)) {
      logger.warn(
        {
          node: jsoncTree.getNode([...headersPath, name]),
          path: [...headersPath, name],
        },
        `Skipped unsupported OpenAPI header "${name}".`,
      );

      continue;
    }

    const schemaPath = [...headerPath, 'schema'];

    if (shouldOmitOas3Property(jsoncTree, logger, schemaPath, context)) {
      continue;
    }

    const node = resolvedHeader.schema === undefined
      ? null
      : processSchema(schemaPath);

    if (!node) {
      logger.warn(
        { node: jsoncTree.getNode(headerPath), path: headerPath },
        `OpenAPI header "${name}" has no supported schema; used unknown.`,
      );
    }

    entries.set(name, node ?? {
      source: jsoncTree.getReconstructedJsonc(headerPath),
      type: 'unknown',
    });
  }

  const properties = Object.fromEntries(entries);
  const nestedTransitiveNodes = Object.values(properties);

  if (!nestedTransitiveNodes.length) {
    return null;
  }

  return {
    ...getStructurePropertyFlags(nestedTransitiveNodes),
    nestedTransitiveNodes,
    properties,
    source,
    type: 'structure',
  };
}

function mergeHeaderVariants(
  previous: TransitiveNode | undefined,
  node: TransitiveNode,
): TransitiveNode {
  if (!previous) {
    return node;
  }

  const variants = previous.type === 'union'
    ? previous.referredTransitiveNodes ?? []
    : [previous];

  const hasMatchingVariant = variants.some((variant) => (
    isEqual(variant.source.value, node.source.value)
  ));

  if (hasMatchingVariant) {
    return previous;
  }

  return inheritPropertyAccess({
    mixin: null,
    referredTransitiveNodes: [...variants, node],
    source: previous.source,
    isReadOnly: previous.isReadOnly,
    isWriteOnly: previous.isWriteOnly,
    type: 'union',
  }, node);
}

/**
 * Merges request header parameters with direct request headers. Conflicting
 * definitions remain alternatives.
 */
export function mergeOas3HeaderStructures(
  structures: StructureTransitiveNode[],
): StructureTransitiveNode | undefined {
  const [first] = structures;

  if (!first) {
    return undefined;
  }

  const merged = new Map<string, TransitiveNode>();

  for (const structure of structures) {
    const entries = Object.entries(structure.properties ?? {});

    for (const [name, node] of entries) {
      merged.set(name, mergeHeaderVariants(merged.get(name), node));
    }
  }

  const properties = Object.fromEntries(merged);
  const nestedTransitiveNodes = Object.values(properties);

  return {
    ...getStructurePropertyFlags(nestedTransitiveNodes),
    nestedTransitiveNodes,
    properties,
    source: first.source,
    ...(first.declarationSource && {
      declarationSource: first.declarationSource,
    }),
    type: 'structure',
  };
}
