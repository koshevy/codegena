import type {
  IntersectionTransitiveNode,
  PropertyWrappingLogic,
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import {
  collectStructureProperties,
  hasStructurePropertyAccess,
} from '@codegena/oas3-core/transitive-utils';
import { factory, isIdentifier, isTypeReferenceNode } from 'typescript';

import { extractTransitiveNodeIdentifier } from '../../ast-utils';
import { createTypescriptTypeAliasVisitorResult } from '../../misc-utils';
import type { VisitorFnProps } from '../../typescript-parser-visitor-fn';
import type {
  TypescriptParserVisitorResult,
} from '../../typescript-parser-visitor-result';

type ObjectDeclaration = StructureTransitiveNode | IntersectionTransitiveNode;

export function isPropertyOmitted(
  property: TransitiveNode,
  mode: PropertyWrappingLogic,
): boolean {
  const flag = mode === 'readOnly' ? 'isReadOnly' : 'isWriteOnly';

  return property[flag] === true;
}

export function getOmittedPropertyNames(
  node: ObjectDeclaration,
  mode: PropertyWrappingLogic,
): string[] {
  const properties = collectStructureProperties([node]);
  const names: string[] = [];

  for (const [name, property] of properties) {
    if (isPropertyOmitted(property, mode)) {
      names.push(name);
    }
  }

  return names;
}

export function createPropertyOmission(
  node: ObjectDeclaration,
  props: Pick<VisitorFnProps, 'getAnotherByTransitiveNode' | 'logger'>,
): TypescriptParserVisitorResult | null {
  const mode = node.applyingWrappingLogic;

  if (!mode || node.isInline) {
    return null;
  }

  if (node.type === 'structure' && !hasStructurePropertyAccess(node, mode)) {
    return null;
  }

  const projectedPropertyNames = node.type === 'intersection'
    ? node.projectedPropertyNames
    : undefined;

  const names = projectedPropertyNames ?? getOmittedPropertyNames(node, mode);

  if (!names.length) {
    return null;
  }

  const { applyingWrappingLogic: _mode, ...original } = node;

  if (original.type === 'intersection') {
    delete original.projectedPropertyNames;
  }

  const base = props.getAnotherByTransitiveNode(original);
  const baseType = extractTransitiveNodeIdentifier(original, base, node);
  const baseName = isTypeReferenceNode(baseType) && isIdentifier(baseType.typeName)
    ? baseType.typeName.text
    : original.name ?? original.suggestedName ?? 'ObjectType';

  // Named by direction: requests omit readOnly fields, responses omit writeOnly fields.
  const suffix = mode === 'readOnly' ? 'Writable' : 'Readable';

  const keys = names.map((name) => factory.createLiteralTypeNode(
    factory.createStringLiteral(name),
  ));

  return createTypescriptTypeAliasVisitorResult({
    fallbackNameAspect: suffix,
    logger: props.logger,
    transitiveNode: { ...node, name: `${baseName}${suffix}` },
    typeNode: factory.createTypeReferenceNode('Omit', [
      baseType,
      keys.length === 1 ? keys[0] : factory.createUnionTypeNode(keys),
    ]),
  });
}

export function resolvePropertyProjectionTarget(node: TransitiveNode): TransitiveNode {
  const visited = new Set<TransitiveNode>();
  let target = node;

  while (target.type === 'reference' && !visited.has(target)) {
    if (target.mixin) {
      return {
        ...target.mixin,
        suggestedName: target.suggestedName ?? target.mixin.suggestedName,
      };
    }

    visited.add(target);
    target = target.ref;
  }

  return target;
}
