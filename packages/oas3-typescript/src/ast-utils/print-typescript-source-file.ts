import type { SourceFile } from 'typescript';

import { createAstToString } from './create-ast-to-string';

/**
 * Print a generated or caller-transformed source file with Codegena's own
 * section layout, Prettier options and import wrapping.
 */
export function printTypescriptSourceFile(sourceFile: SourceFile): Promise<string> {
  return createAstToString(sourceFile, sourceFile.fileName)();
}
