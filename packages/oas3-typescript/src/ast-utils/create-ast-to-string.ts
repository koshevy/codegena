import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';
import { format } from 'prettier';
import {
  createSourceFile,
  EmitHint,
  factory,
  isDeclarationStatement,
  isExportAssignment,
  isExportDeclaration,
  isImportDeclaration,
  isSourceFile,
  ScriptKind,
  ScriptTarget,
  type Node as TsNode,
  type SourceFile,
  type Statement,
} from 'typescript';

import { createPrinterCached } from './create-printer-cached';
import { wrapLongNamedImportsAndExports } from './wrap-long-named-imports-and-exports';
import { getPrettierOptions } from '../../prettier-options/prettier-options';
import { enrichTypescriptNode } from '../misc-utils/enrich-typescript-node';

function isTrailingExport(statement: Statement): boolean {
  return isExportAssignment(statement) || isExportDeclaration(statement);
}

function printSourceFileSections(sourceFile: SourceFile): string {
  const imports = sourceFile.statements.filter(isImportDeclaration);

  const declarations = sourceFile.statements.filter((statement) => (
    !isImportDeclaration(statement) && !isTrailingExport(statement)
  ));

  const trailingExports = sourceFile.statements.filter((item) => isTrailingExport(item));

  const sections = [
    imports,
    ...declarations.map((statement) => [statement]),
    trailingExports,
  ]
    .filter((statements) => statements.length > 0)
    .map((statements) => {
      const section = factory.updateSourceFile(sourceFile, statements);
      const printed = createPrinterCached().printNode(
        EmitHint.Unspecified,
        section,
        sourceFile,
      );

      return printed.trimEnd();
    });

  return sections.join('\n\n');
}

export function createAstToString(
  ast: TsNode,
  relativeFilePath: string,
  transitiveNode?: TransitiveNode,
): () => Promise<string> {
  return async (): Promise<string> => {
    const astToPrint = transitiveNode && !transitiveNode.isInline
      && isDeclarationStatement(ast)
      ? enrichTypescriptNode(ast, transitiveNode)
      : ast;

    if (isSourceFile(astToPrint)) {
      const printedFile = printSourceFileSections(astToPrint);
      const prettierOptions = await getPrettierOptions();
      const formattedFile = await format(printedFile, prettierOptions);

      return wrapLongNamedImportsAndExports(
        formattedFile.trimEnd(),
        prettierOptions.printWidth,
      );
    }

    const sourceFile = createSourceFile(
      relativeFilePath,
      '',
      ScriptTarget.Latest,
      false,
      ScriptKind.TS,
    );

    const printedNode = createPrinterCached().printNode(
      EmitHint.Unspecified,
      astToPrint,
      sourceFile,
    );

    return printedNode;
  };
}
