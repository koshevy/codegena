import type { Logger } from '@codegena/oas3-core/logger';
import {
  isOperation,
  isParameter,
  isReferenceObject,
  type Parameter,
} from '@codegena/oas3-core/oas3';

import { getLocalReferencePath } from './get-local-reference-path';
import { shouldOmitOas3Property } from './oas3-direct-property-access';
import type { ActiveJsoncTree } from '../../active-jsonc-tree';
import type { ReconstructedJsoncValue } from '../../reconstruct-jsonc-value';

export interface ParameterAtPath {
  declarationPath: string[];
  parameter: Parameter;
  path: string[];
  schemaPath: string[] | null;
}

/**
 * Prefers a parameter schema over the first media-content schema.
 */
export function getOas3ParameterSchemaPath({
  parameter,
  path,
}: Pick<ParameterAtPath, 'parameter' | 'path'>): string[] | null {
  if (parameter.schema !== undefined) {
    return [...path, 'schema'];
  }

  const content = Object.entries(parameter.content ?? {})[0];

  return content?.[1].schema !== undefined
    ? [...path, 'content', content[0], 'schema']
    : null;
}

function mapParameterAtPath(
  parameter: unknown,
  path: string[],
  tree: ActiveJsoncTree,
): ParameterAtPath | undefined {
  const referencePath = isReferenceObject(parameter)
    ? getLocalReferencePath(parameter.$ref)
    : null;

  const resolved = referencePath ? tree.getData(referencePath) : parameter;

  if (!isParameter(resolved)) {
    return undefined;
  }

  const entry = {
    declarationPath: path,
    parameter: resolved,
    path: referencePath ?? path,
  };

  return { ...entry, schemaPath: getOas3ParameterSchemaPath(entry) };
}

/**
 * Applies operation-level overrides to path-level parameters by name and target.
 */
export function getOas3OperationParameters(
  jsoncTree: ActiveJsoncTree,
  logger: Logger,
  operationPath: string[],
): ParameterAtPath[] {
  const pathItemPath = operationPath.slice(0, 2);
  const pathItem = jsoncTree.getData(pathItemPath);
  const operation = jsoncTree.getData(operationPath);

  const pathParameters = typeof pathItem === 'object'
    && pathItem !== null
    && 'parameters' in pathItem
    && Array.isArray(pathItem.parameters)
    ? pathItem.parameters
    : [];

  const operationParameters = isOperation(operation)
    ? operation.parameters ?? []
    : [];

  const entries = [
    ...pathParameters.map((parameter, index) => ({
      parameter,
      path: [...pathItemPath, 'parameters', String(index)],
    })),
    ...operationParameters.map((parameter, index) => ({
      parameter,
      path: [...operationPath, 'parameters', String(index)],
    })),
  ];

  const resolved = entries.flatMap(({ parameter, path }) => {
    const entry = mapParameterAtPath(parameter, path, jsoncTree);

    if (entry) {
      return [entry];
    }

    logger.warn(
      { node: jsoncTree.getNode(path), path },
      'Skipped unsupported OpenAPI parameter or unresolved parameter reference.',
    );

    return [];
  });

  const latestByIdentity = new Map(
    resolved.map((entry) => [
      `${entry.parameter.in}:${entry.parameter.name}`,
      entry,
    ] as const),
  );

  return [...latestByIdentity.values()].filter(({ schemaPath }) => (
    !schemaPath || !shouldOmitOas3Property(jsoncTree, logger, schemaPath)
  ));
}

/**
 * Reveals the parameter list that contributes to a generated declaration.
 */
export function getOas3ParameterSource(
  tree: ActiveJsoncTree,
  operationPath: string[],
  entries: ParameterAtPath[],
): ReconstructedJsoncValue | undefined {
  const entry = entries.find(({ declarationPath }) => (
    declarationPath[operationPath.length] === 'parameters'
  )) ?? entries[0];

  return entry && tree.getReconstructedJsonc(entry.declarationPath.slice(0, -1));
}
