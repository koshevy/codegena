import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';
import {
  factory,
  isTypeAliasDeclaration,
  isTypeReferenceNode,
  SyntaxKind,
  type Statement,
} from 'typescript';

import { extractTransitiveNodeIdentifier } from '../../../ast-utils';
import type { VisitorFnProps } from '../../../typescript-parser-visitor-fn';

export function createNamespaceTypeAlias(
  alias: string,
  node: TransitiveNode,
  result: ReturnType<VisitorFnProps['getAnotherByTransitiveNode']>,
  owner: TransitiveNode,
): Statement {
  const referencedType = extractTransitiveNodeIdentifier(node, result, owner);

  const typeParameters = (
    typeof result !== 'function' && isTypeAliasDeclaration(result.ast)
      ? result.ast.typeParameters
      : undefined
  );

  const typeArguments = typeParameters?.map((parameter) => (
    factory.createTypeReferenceNode(parameter.name)
  ));

  const typeNode = (
    typeArguments?.length && isTypeReferenceNode(referencedType)
      ? factory.createTypeReferenceNode(
          referencedType.typeName,
          typeArguments,
        )
      : referencedType
  );

  return factory.createTypeAliasDeclaration(
    [factory.createModifier(SyntaxKind.ExportKeyword)],
    alias,
    typeParameters,
    typeNode,
  );
}
