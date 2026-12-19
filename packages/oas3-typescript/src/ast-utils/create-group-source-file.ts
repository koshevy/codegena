import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';
import {
  createSourceFile,
  factory,
  isDeclarationStatement,
  isIdentifier,
  isImportDeclaration,
  isNamedImports,
  isTypeAliasDeclaration,
  isTypeReferenceNode,
  ScriptKind,
  ScriptTarget,
  type DeclarationStatement,
  type SourceFile,
  type Statement,
} from 'typescript';

import { enrichTypescriptNode } from '../misc-utils/enrich-typescript-node';
import type { TypescriptParserVisitorResult } from '../typescript-parser-visitor-result';

export function createGroupSourceFile(
  fileName: string,
  surroundingStatements: Statement[],
  groupedItems: TypescriptParserVisitorResult[],
  precedingDeclarations: Statement[] = [],
): SourceFile {
  const sourceFile = createSourceFile(
    fileName,
    '',
    ScriptTarget.Latest,
    false,
    ScriptKind.TS,
  );

  const documentedNodes = new Set<TransitiveNode>();
  const imports = surroundingStatements.filter(isImportDeclaration);

  const trailingStatements = surroundingStatements.filter((statement) => (
    !isImportDeclaration(statement)
  ));

  const shadowsOmit = groupedItems.some(({ identifierName }) => identifierName === 'Omit')
    || imports.some(({ importClause }) => {
      const bindings = importClause?.namedBindings;

      return bindings && isNamedImports(bindings)
        && bindings.elements.some(({ name }) => name.text === 'Omit');
    });

  const declarations = groupedItems.map((item) => {
    if (!isDeclarationStatement(item.ast)) {
      throw new Error('A grouped TypeScript result must contain a declaration.');
    }

    const documentationNode = item.annotationsSourceNode ?? item.transitiveNode;
    const shouldEnrich = !documentedNodes.has(documentationNode)
      && !item.transitiveNode.isInline;

    documentedNodes.add(documentationNode);

    const declaration = shouldEnrich
      ? enrichTypescriptNode(item.ast, documentationNode)
      : item.ast;

    if (!isDeclarationStatement(declaration)) {
      throw new Error('A grouped TypeScript result must remain a declaration.');
    }

    return shadowsOmit ? qualifyOmitUtility(declaration) : declaration;
  });

  return factory.updateSourceFile(sourceFile, [
    ...imports,
    ...precedingDeclarations,
    ...declarations,
    ...trailingStatements,
  ]);
}

function qualifyOmitUtility(declaration: DeclarationStatement): DeclarationStatement {
  if (!isTypeAliasDeclaration(declaration)
    || !isTypeReferenceNode(declaration.type)
    || !isIdentifier(declaration.type.typeName)
    || declaration.type.typeName.text !== 'Omit'
    || declaration.type.typeArguments?.length !== 2
  ) {
    return declaration;
  }

  const utility = factory.createQualifiedName(
    factory.createIdentifier('globalThis'),
    'Omit',
  );

  return factory.updateTypeAliasDeclaration(
    declaration,
    declaration.modifiers,
    declaration.name,
    declaration.typeParameters,
    factory.updateTypeReferenceNode(
      declaration.type,
      utility,
      declaration.type.typeArguments,
    ),
  );
}
