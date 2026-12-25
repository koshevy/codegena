import {
  factory,
  NodeFlags,
  SyntaxKind,
  type Statement,
} from 'typescript';

import {
  collectOperationSchemaResults,
  createLibNamespace,
  createNamespaceTypeAlias,
  createOas3VisitorResult,
} from './utils';
import type {
  TypescriptParserVisitorFn,
} from '../../typescript-parser-visitor-fn';
import type {
  TypescriptParserVisitorResult,
} from '../../typescript-parser-visitor-result';

export const visitorEntrypointRecord: TypescriptParserVisitorFn = (props) => {
  const { getAnotherByTransitiveNode, transitiveNode } = props;

  if (transitiveNode.type !== 'entrypointRecord') {
    return null;
  }

  const members = [
    ['PathParameters', transitiveNode.pathParameters],
    ['QueryParameters', transitiveNode.queryParameters],
    ['Request', transitiveNode.request],
    ['RequestHeaders', transitiveNode.request?.headers],
    ['Response', transitiveNode.response],
    ['ResponseHeaders', transitiveNode.response?.headerRecord],
  ] as const;

  const aliases: Statement[] = [];
  const nestedResults: TypescriptParserVisitorResult[] = [];

  for (const [label, node] of members) {
    if (!node) {
      continue;
    }

    const member = getAnotherByTransitiveNode(node);

    aliases.push(createNamespaceTypeAlias(label, node, member, transitiveNode));

    if (typeof member !== 'function') {
      nestedResults.push(member);
    }
  }

  const schemas = collectOperationSchemaResults(
    nestedResults,
    getAnotherByTransitiveNode,
  );

  const libMembers = schemas.map(({ name, result: schemaResult }) => ({
    name,
    source: schemaResult.transitiveNode,
    type: factory.createTypeReferenceNode(`__${name}`),
  }));

  const statements = [
    ...aliases,
    ...(libMembers.length ? [createLibNamespace(libMembers)] : []),
  ];

  const result = createOas3VisitorResult(
    (identifierName) => factory.createModuleDeclaration(
      [factory.createModifier(SyntaxKind.ExportKeyword)],
      factory.createIdentifier(identifierName),
      factory.createModuleBlock(statements),
      NodeFlags.Namespace,
    ),
    transitiveNode,
    'Operation',
    props,
  );

  return {
    ...result,
    dependencies: schemas.map(({ result: schemaResult }) => schemaResult),
    importAliases: Object.fromEntries(schemas.map(({ name }) => (
      [name, `__${name}`]
    ))),
  };
};
