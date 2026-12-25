import { factory, SyntaxKind, type TypeNode } from 'typescript';

export function createEmptyObjectType(): TypeNode {
  const key = factory.createParameterDeclaration(
    undefined,
    undefined,
    'key',
    undefined,
    factory.createKeywordTypeNode(SyntaxKind.StringKeyword),
  );

  const index = factory.createIndexSignature(
    undefined,
    [key],
    factory.createKeywordTypeNode(SyntaxKind.NeverKeyword),
  );

  return factory.createTypeLiteralNode([index]);
}
