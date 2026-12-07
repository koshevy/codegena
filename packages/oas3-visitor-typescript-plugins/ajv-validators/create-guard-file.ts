import type {
  UltimateParserVisitorResult, UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import { getPrettierOptions } from '@codegena/oas3-visitor-typescript/prettier-options';
import { format } from 'prettier';
import type { Node } from 'typescript';

type Result = UltimateParserVisitorResult<Node>;
export type GuardGroup = UltimateParserVisitorResultGroup<object, Node>;

export async function formatGuard(text: string): Promise<string> {
  return format(text, await getPrettierOptions());
}

export function createGuardFile(
  fileName: string, render: () => Promise<string>, groupedItems: Result[] = [],
): GuardGroup {
  let rendered: Promise<string> | undefined;
  const toString = (): Promise<string> => rendered ??= render();

  return { fileName, groupedItems, sourceFile: toString, toString };
}
