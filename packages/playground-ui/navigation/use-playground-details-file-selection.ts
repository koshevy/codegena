import {
  type GraphPayload,
  getGraphSelectionState,
  toggleSelectedNode,
} from '@codegena/graph-core';
import { useCallback } from 'react';

import type { useSelectChange } from './use-select-change';

interface PlaygroundDetailsFileSelectionOptions {
  explicitSelectedNodeIds: string[];
  graph: GraphPayload;
  onSelectChange: ReturnType<typeof useSelectChange>;
  shouldRevealFile: boolean;
}

export function usePlaygroundDetailsFileSelection({
  explicitSelectedNodeIds,
  graph,
  onSelectChange,
  shouldRevealFile,
}: PlaygroundDetailsFileSelectionOptions): (
  fileId: string,
  isShiftSelection: boolean,
  relatedFileIds?: readonly string[],
  onCommit?: () => void,
) => void {
  return useCallback((fileId, isShiftSelection, relatedFileIds, onCommit): void => {
    const explicitIds = relatedFileIds
      ? new Set([fileId, ...relatedFileIds])
      : toggleSelectedNode(
          graph,
          new Set(explicitSelectedNodeIds),
          fileId,
          isShiftSelection,
        );

    const isUnchangedBatch = relatedFileIds !== undefined
      && explicitIds.size === explicitSelectedNodeIds.length
      && explicitSelectedNodeIds.every((id) => explicitIds.has(id));

    if (isUnchangedBatch) {
      onCommit?.();

      return;
    }

    const activeIds = getGraphSelectionState(graph, explicitIds).activeNodeIds;

    onSelectChange(
      [...activeIds],
      explicitIds.has(fileId) ? fileId : undefined,
      shouldRevealFile,
      [...explicitIds],
      onCommit,
    );
  }, [
    explicitSelectedNodeIds,
    graph,
    onSelectChange,
    shouldRevealFile,
  ]);
}
