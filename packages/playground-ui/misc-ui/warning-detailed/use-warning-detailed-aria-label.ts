import type { GraphPayloadSourceLocation } from '@codegena/graph-core';
import { isYamlSourceFile } from '@codegena/oas3-core/transitive-parser';
import { useMemo } from 'react';

export function useWarningDetailedAriaLabel(
  location: GraphPayloadSourceLocation | undefined,
): string | undefined {
  const fileName = location?.fileName;
  const line = location?.line;
  const col = location?.col;

  return useMemo(() => {
    if (fileName === undefined || line === undefined || col === undefined) {
      return;
    }

    const language = isYamlSourceFile(fileName) ? 'YAML' : 'JSON';

    return `Reveal ${fileName}:${line}:${col} in ${language} editor`;
  }, [
    fileName,
    line,
    col,
  ]);
}
