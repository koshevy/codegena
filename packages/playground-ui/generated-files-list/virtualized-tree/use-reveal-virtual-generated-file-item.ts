import type {
  GeneratedFileReferenceSelection,
} from '@codegena/playground-ui/generated-file-details';
import type { ReactVirtualizer } from '@tanstack/react-virtual';
import { useCallback, useEffect, useRef } from 'react';

import { getVirtualTreeRowId, type VirtualTreeRow } from './flatten-visible-tree';
import { getFileTreeRevealId } from '../reveal';

interface RevealVirtualGeneratedFileItemOptions {
  defaultSelectedNodeIds: string[];
  isActive: boolean;
  referenceSelection?: GeneratedFileReferenceSelection;
  rows: VirtualTreeRow[];
  virtualizer: ReactVirtualizer<HTMLDivElement, Element>;
}

export function useRevealVirtualGeneratedFileItem({
  defaultSelectedNodeIds,
  isActive,
  referenceSelection,
  rows,
  virtualizer,
}: RevealVirtualGeneratedFileItemOptions): (nodeId: string) => void {
  const previousSelectedIdsRef = useRef(defaultSelectedNodeIds);
  const locallyChangedNodeIdRef = useRef<string | null>(null);
  const pendingRevealIdRef = useRef<string | null>(null);

  const markLocallySelected = useCallback((nodeId: string): void => {
    locallyChangedNodeIdRef.current = nodeId;
    pendingRevealIdRef.current = null;
  }, []);

  useEffect(() => {
    const previousIds = previousSelectedIdsRef.current;

    if (previousIds !== defaultSelectedNodeIds || pendingRevealIdRef.current === null) {
      pendingRevealIdRef.current = isActive
        ? getFileTreeRevealId(
            previousIds,
            defaultSelectedNodeIds,
            locallyChangedNodeIdRef.current,
          )
        : null;
    }

    previousSelectedIdsRef.current = defaultSelectedNodeIds;
    locallyChangedNodeIdRef.current = null;
  }, [
    defaultSelectedNodeIds,
    isActive,
  ]);

  useEffect(() => {
    if (referenceSelection?.targetFileId) {
      pendingRevealIdRef.current = referenceSelection.targetFileId;
    }
  }, [referenceSelection]);

  useEffect(() => {
    const selectedId = pendingRevealIdRef.current;

    if (!isActive || !selectedId) {
      return;
    }

    const index = rows.findIndex((row) => getVirtualTreeRowId(row) === selectedId);

    if (index !== -1) {
      virtualizer.scrollToIndex(index, { align: 'auto' });
      pendingRevealIdRef.current = null;
    }
  }, [
    defaultSelectedNodeIds,
    isActive,
    referenceSelection,
    rows,
    virtualizer,
  ]);

  return markLocallySelected;
}
