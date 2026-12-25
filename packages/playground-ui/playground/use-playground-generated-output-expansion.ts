import type { GraphPayload } from '@codegena/graph-core';
import { getAncestorDirectoryIds } from '@codegena/graph-ui';
import { useCallback, useState } from 'react';

import type { GeneratedOutputExpansion } from './generated-output';

export function usePlaygroundGeneratedOutputExpansion(graph: GraphPayload): {
  expansion: GeneratedOutputExpansion;
  expandFilePaths: (fileIds: readonly string[]) => void;
} {
  const [expandedDirectoryIds, setExpandedDirectoryIds] = useState<Set<string>>(
    () => new Set(['.']),
  );

  const [expandedFileIds, setExpandedFileIds] = useState<string[]>([]);

  const expandFilePaths = useCallback((fileIds: readonly string[]): void => {
    const directoryIds = getAncestorDirectoryIds(graph, fileIds).filter((id) => (
      id !== '.'
    ));

    if (directoryIds.length === 0) {
      return;
    }

    setExpandedDirectoryIds((current) => {
      const expandedIds = new Set([...current, ...directoryIds]);

      return expandedIds.size === current.size ? current : expandedIds;
    });

    setExpandedFileIds((current) => {
      const expandedIds = new Set([...current, ...directoryIds]);

      return expandedIds.size === current.length ? current : [...expandedIds];
    });
  }, [graph]);

  return {
    expansion: {
      expandedDirectoryIds,
      expandedFileIds,
      setExpandedDirectoryIds,
      setExpandedFileIds,
    },
    expandFilePaths,
  };
}
