import type {
  GraphPayloadGroupNode,
  GraphPayloadNode,
} from '@codegena/graph-core';
import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useEffect,
  useRef,
} from 'react';

import type { GeneratedFilesListProps } from './generated-files-list.props';
import { getFileTreeRevealId } from './reveal';

interface RevealGeneratedFileItemOptions {
  expandableFileIds: ReadonlySet<string>;
  expandedItems: string[];
  graphNodes: GraphPayloadNode[];
  isActive: boolean;
  locallyChangedNodeIdRef: RefObject<string | null>;
  referenceSelection?: GeneratedFilesListProps['referenceSelection'];
  selectedNodeIds: string[];
  setExpandedItems: Dispatch<SetStateAction<string[]>>;
}

function getExpandableParentIds(
  nodes: GraphPayloadNode[],
  selectedNode: GraphPayloadNode,
  expandableFileIds: ReadonlySet<string>,
): string[] {
  if (selectedNode.data.kind === 'directory') {
    if (selectedNode.id === '.') {
      return [];
    }

    const parents = selectedNode.id.split('/');

    return parents.map((_, index) => parents.slice(0, index + 1).join('/'));
  }

  const group = 'type' in selectedNode && selectedNode.type === 'default'
    ? selectedNode
    : nodes.find((node): node is GraphPayloadGroupNode => (
        node.data.kind === 'group' && node.id === selectedNode.parentId
      ));

  if (!group) {
    return [];
  }

  const directoryParts = group.data.fileName.split('/').slice(0, -1);
  const directories = directoryParts.map((_, index) => (
    directoryParts.slice(0, index + 1).join('/')
  ));

  return expandableFileIds.has(group.id) ? [...directories, group.id] : directories;
}

export function useRevealGeneratedFileItem({
  expandableFileIds,
  expandedItems,
  graphNodes,
  isActive,
  locallyChangedNodeIdRef,
  referenceSelection,
  selectedNodeIds,
  setExpandedItems,
}: RevealGeneratedFileItemOptions): RefObject<HTMLDivElement | null> {
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingRevealIdRef = useRef<string | null>(null);
  const previousSelectedNodeIdsRef = useRef(selectedNodeIds);

  useEffect(() => {
    const previousIds = previousSelectedNodeIdsRef.current;

    if (previousIds !== selectedNodeIds || pendingRevealIdRef.current === null) {
      pendingRevealIdRef.current = isActive
        ? getFileTreeRevealId(
            previousIds,
            selectedNodeIds,
            locallyChangedNodeIdRef.current,
          )
        : null;
    }

    previousSelectedNodeIdsRef.current = selectedNodeIds;
    locallyChangedNodeIdRef.current = null;
  }, [
    isActive,
    locallyChangedNodeIdRef,
    selectedNodeIds,
  ]);

  useEffect(() => {
    if (referenceSelection?.targetFileId) {
      pendingRevealIdRef.current = referenceSelection.targetFileId;
    }
  }, [referenceSelection]);

  useEffect(() => {
    const selectedNodeId = pendingRevealIdRef.current;

    if (!isActive || !selectedNodeId) {
      return;
    }

    const node = graphNodes.find(({ id }) => id === selectedNodeId);

    if (!node) {
      return;
    }

    const parentIds = getExpandableParentIds(graphNodes, node, expandableFileIds);
    const hasCollapsedParents = parentIds.some((id) => !expandedItems.includes(id));

    if (hasCollapsedParents) {
      setExpandedItems((current) => [...new Set([...current, ...parentIds])]);

      return;
    }

    const items = rootRef.current?.querySelectorAll<HTMLElement>('[data-node-id]');
    const availableItems = [...items ?? []];

    const target = availableItems.find((item) => (
      item.dataset['nodeId'] === selectedNodeId
    ));

    const parent = !target && node.data.kind === 'item'
      ? availableItems.find((item) => item.dataset['nodeId'] === node.parentId)
      : undefined;

    if (!target && !parent) {
      return;
    }

    const row = (target ?? parent)?.querySelector<HTMLElement>(
      ':scope > .MuiTreeItem-content',
    );

    row?.scrollIntoView({ block: 'nearest' });
    pendingRevealIdRef.current = null;
  }, [
    expandableFileIds,
    expandedItems,
    graphNodes,
    isActive,
    referenceSelection,
    selectedNodeIds,
    setExpandedItems,
  ]);

  return rootRef;
}
