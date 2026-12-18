import type {
  UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import type { Node as TsNode, SourceFile } from 'typescript';

import { printTypescriptSourceFile } from './print-typescript-source-file';

type TypescriptResultGroup = UltimateParserVisitorResultGroup<SourceFile, TsNode>;

/**
 * Print the group's current source file, so a caller can replace
 * `sourceFile` with a transformed one before printing. A copy of the group
 * prints its own `sourceFile`; a detached call prints the original group's.
 */
export function withSourceFileToString<
  TGroup extends Omit<TypescriptResultGroup, 'toString'>,
>(group: TGroup): TGroup & Pick<TypescriptResultGroup, 'toString'> {
  const printableGroup = {
    ...group,
    toString(
      this: Pick<TypescriptResultGroup, 'sourceFile'> | undefined,
    ): Promise<string> {
      return printTypescriptSourceFile(this?.sourceFile ?? printableGroup.sourceFile);
    },
  };

  return printableGroup;
}
