import type { Node, ReactFlowInstance } from '@xyflow/react';
import {
  type RefObject,
  useCallback,
  useEffect,
  useState,
} from 'react';

import type { GraphFileReferenceSelection } from '../graph-selection';

const centerAnimationDuration = 350;

/**
 * Fits revealed nodes or centers a toggled directory after ELK finishes layout.
 */
interface FocusGraphNodeAfterLayoutOptions {
  fitViewRevision: number;
  fitViewAfterBulkChangeRef: RefObject<boolean>;
  isActive: boolean;
  isCurrentLayoutReady: boolean;
  nodes: Node[];
  onGraphInit: () => void;
  pendingRevealedNodeIdsRef: RefObject<string[]>;
  referenceSelection?: GraphFileReferenceSelection;
  toggledDirectoryIdRef: RefObject<string | null>;
}

export function useFocusGraphNodeAfterLayout({
  fitViewRevision,
  fitViewAfterBulkChangeRef,
  isActive,
  isCurrentLayoutReady,
  nodes,
  onGraphInit,
  pendingRevealedNodeIdsRef,
  referenceSelection,
  toggledDirectoryIdRef,
}: FocusGraphNodeAfterLayoutOptions): (instance: ReactFlowInstance) => void {
  const [instance, setInstance] = useState<ReactFlowInstance | null>(null);

  const handleInit = useCallback((graphInstance: ReactFlowInstance): void => {
    setInstance(graphInstance);
    onGraphInit();
  }, [
    onGraphInit,
  ]);

  useEffect(() => {
    if (!isActive || !isCurrentLayoutReady || !instance) {
      return;
    }

    if (fitViewAfterBulkChangeRef.current) {
      fitViewAfterBulkChangeRef.current = false;
      pendingRevealedNodeIdsRef.current = [];
      toggledDirectoryIdRef.current = null;
      void instance.fitView({
        duration: centerAnimationDuration,
        maxZoom: 1,
        padding: 0.18,
      });

      return;
    }

    const revealedNodeIds = pendingRevealedNodeIdsRef.current;

    if (revealedNodeIds.length > 0) {
      const visibleNodeIds = new Set(nodes.map(({ id }) => id));

      if (revealedNodeIds.some((id) => !visibleNodeIds.has(id))) {
        return;
      }

      pendingRevealedNodeIdsRef.current = [];
      toggledDirectoryIdRef.current = null;
      void instance.fitView({
        duration: centerAnimationDuration,
        // Use the layout dimensions if newly revealed nodes have yet to be measured.
        includeHiddenNodes: true,
        maxZoom: 0.75,
        minZoom: 0,
        nodes: revealedNodeIds.map((id) => ({ id })),
      });

      return;
    }

    const toggledDirectoryId = toggledDirectoryIdRef.current;

    if (!toggledDirectoryId) {
      return;
    }

    const directory = nodes.find(({ id }) => id === toggledDirectoryId);

    if (!directory) {
      return;
    }

    toggledDirectoryIdRef.current = null;

    const centerX = directory.position.x + Number(directory.style?.width) / 2;
    const centerY = directory.position.y + Number(directory.style?.height) / 2;

    void instance.setCenter(centerX, centerY, {
      duration: centerAnimationDuration,
      zoom: instance.getZoom(),
    });
  }, [
    fitViewRevision,
    fitViewAfterBulkChangeRef,
    instance,
    isActive,
    isCurrentLayoutReady,
    nodes,
    pendingRevealedNodeIdsRef,
    referenceSelection,
    toggledDirectoryIdRef,
  ]);

  return handleInit;
}
