import type { GraphPayload } from '@codegena/graph-core';
import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { getAncestorDirectoryIds } from './get-ancestor-directory-ids';

export interface GraphFileReferenceSelection {
  targetFileId?: string;
}

export function useRevealGraphNode(
  {
    defaultSelectedNodeIds,
    expandedDirectoryIds,
    graph,
    isActive,
    pendingRevealedNodeIdsRef,
    referenceSelection,
    setExpandedDirectoryIds,
  }: {
    defaultSelectedNodeIds: string[];
    expandedDirectoryIds: ReadonlySet<string>;
    graph: GraphPayload;
    isActive: boolean;
    pendingRevealedNodeIdsRef: RefObject<string[]>;
    referenceSelection?: GraphFileReferenceSelection;
    setExpandedDirectoryIds: Dispatch<SetStateAction<Set<string>>>;
  },
): {
  explicitlySelectedIds: Set<string>;
  handleGraphInit: () => void;
  recordLocalSelection: (ids: string[]) => void;
  setExplicitlySelectedIds: Dispatch<SetStateAction<Set<string>>>;
} {
  const [explicitlySelectedIds, setExplicitlySelectedIds] = useState<Set<string>>(
    () => new Set(defaultSelectedNodeIds),
  );

  const pendingLocalSelectionsRef = useRef(new WeakSet<string[]>());
  const previousSelectionRef = useRef(defaultSelectedNodeIds);
  const previousReferenceSelectionRef = useRef<GraphFileReferenceSelection>(undefined);
  const wasActiveRef = useRef(isActive);

  const recordLocalSelection = useCallback((ids: string[]): void => {
    pendingRevealedNodeIdsRef.current = [];
    pendingLocalSelectionsRef.current.add(ids);
  }, [pendingRevealedNodeIdsRef]);

  const revealNodes = useCallback((nodeIds: string[]): void => {
    if (nodeIds.length === 1 && graph.nodes.every(({ id }) => id !== nodeIds[0])) {
      return;
    }

    pendingRevealedNodeIdsRef.current = nodeIds;

    const collapsedDirectoryIds = getAncestorDirectoryIds(graph, nodeIds)
      .filter((id) => !expandedDirectoryIds.has(id));

    if (collapsedDirectoryIds.length > 0) {
      setExpandedDirectoryIds((current) => new Set([
        ...current,
        ...collapsedDirectoryIds,
      ]));
    }
  }, [
    expandedDirectoryIds,
    graph,
    pendingRevealedNodeIdsRef,
    setExpandedDirectoryIds,
  ]);

  useEffect(() => {
    const previousSelection = previousSelectionRef.current;
    const isSelectionChanged = previousSelection !== defaultSelectedNodeIds;
    const isBecameActive = isActive && !wasActiveRef.current;

    previousSelectionRef.current = defaultSelectedNodeIds;
    wasActiveRef.current = isActive;

    if (isSelectionChanged) {
      pendingRevealedNodeIdsRef.current = [];
    }

    if (!isActive || (!isSelectionChanged && !isBecameActive)) {
      return;
    }

    // The parent echoes a graph click with the exact array emitted for it.
    const isLocalEcho = pendingLocalSelectionsRef.current.delete(defaultSelectedNodeIds);

    if (isLocalEcho) {
      return;
    }

    const selectedIds = new Set(defaultSelectedNodeIds);
    const hasNewReferenceTarget = referenceSelection?.targetFileId !== undefined
      && referenceSelection !== previousReferenceSelectionRef.current;

    setExplicitlySelectedIds(selectedIds);

    if (!isSelectionChanged || hasNewReferenceTarget) {
      return;
    }

    const previousIds = new Set(previousSelection);
    const newlySelectedNodeIds = defaultSelectedNodeIds.filter((id) => (
      !previousIds.has(id)
    ));
    const selectedNodeId = newlySelectedNodeIds[0]
      ?? (defaultSelectedNodeIds.length === 1
        ? defaultSelectedNodeIds[0]
        : undefined);

    if (!selectedNodeId) {
      return;
    }

    const selectedFileIds = newlySelectedNodeIds.length > 1
      ? graph.nodes
          .filter(({ data, id }) => data.kind === 'group' && selectedIds.has(id))
          .map(({ id }) => id)
      : [];

    revealNodes(selectedFileIds.length > 1 ? selectedFileIds : [selectedNodeId]);
  }, [
    defaultSelectedNodeIds,
    graph.nodes,
    isActive,
    pendingRevealedNodeIdsRef,
    referenceSelection,
    revealNodes,
  ]);

  useEffect(() => {
    if (!isActive || referenceSelection === previousReferenceSelectionRef.current) {
      return;
    }

    previousReferenceSelectionRef.current = referenceSelection;

    if (referenceSelection?.targetFileId) {
      revealNodes([referenceSelection.targetFileId]);
    }
  }, [
    isActive,
    referenceSelection,
    revealNodes,
  ]);

  const handleGraphInit = useCallback((): void => {
    const selectedNodeId = defaultSelectedNodeIds.length === 1
      ? defaultSelectedNodeIds[0]
      : undefined;

    if (isActive && selectedNodeId && pendingRevealedNodeIdsRef.current.length === 0) {
      revealNodes([selectedNodeId]);
    }
  }, [
    defaultSelectedNodeIds,
    isActive,
    pendingRevealedNodeIdsRef,
    revealNodes,
  ]);

  return {
    explicitlySelectedIds,
    handleGraphInit,
    recordLocalSelection,
    setExplicitlySelectedIds,
  };
}
