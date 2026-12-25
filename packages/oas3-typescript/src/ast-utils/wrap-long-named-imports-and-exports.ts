import {
  createSourceFile,
  isExportDeclaration,
  isImportDeclaration,
  ScriptTarget,
} from 'typescript';

const namedModuleDeclarationPattern = (
  /^((?:import|export)(?: type)? \{) ([^{}]+) (\} from .+)$/
);

/**
 * Wraps long named imports and re-exports that Prettier keeps on one line.
 * Moves the module path below `from` when needed.
 */
export function wrapLongNamedImportsAndExports(
  sourceText: string,
  printWidth: number,
): string {
  const lines = sourceText.split('\n');
  const hasLongNamedDeclaration = lines.some((line) => (
    line.length > printWidth && namedModuleDeclarationPattern.test(line)
  ));

  if (!hasLongNamedDeclaration) {
    return sourceText;
  }

  const sourceFile = createSourceFile('output.ts', sourceText, ScriptTarget.Latest);
  const wrappedLines = new Map<number, string>();

  sourceFile.statements.forEach((statement) => {
    if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) {
      return;
    }

    const { line: index } = sourceFile.getLineAndCharacterOfPosition(
      statement.getStart(sourceFile),
    );
    const line = lines[index];

    if (line.length <= printWidth) {
      return;
    }

    const match = line.match(namedModuleDeclarationPattern);

    if (!match) {
      return;
    }

    const [, start, specifier, end] = match;
    const moduleEnding = end.length > printWidth
      ? end.replace(' from ', ' from\n  ')
      : end;

    wrappedLines.set(index, `${start}\n  ${specifier},\n${moduleEnding}`);
  });

  return lines.map((line, index) => wrappedLines.get(index) ?? line).join('\n');
}
