import type {
  GraphPayload,
  GraphPayloadDirectoryNode,
  GraphPayloadGroupNode,
  GraphPayloadItemNode,
  GraphPayloadLog,
  GraphPayloadNode,
} from '@codegena/graph-core';
import { useMemo } from 'react';

import type {
  GeneratedFileReferenceSelection,
} from './generated-file-reference-selection';
import {
  getGeneratedDeclarationsByFileId,
} from './get-generated-declarations-by-file-id';
import {
  type GeneratedFileRelations,
  getGeneratedFileRelations,
} from './get-generated-file-relations';
import { useVisibleDirectories } from './use-visible-directories';
import { useVisibleFiles } from './use-visible-files';
import { useUniqueWarningLogs, useWarningLogs } from './warning-logs';

const smoothScrollFileLimit = 15;

interface GeneratedFileDetailsContentOptions {
  explicitSelectedNodeIds: string[];
  focusedWarning?: GraphPayloadLog;
  graph: GraphPayload;
  referenceSelection?: GeneratedFileReferenceSelection;
  selectedGeneratedLine?: number;
  selectedNodeIds: string[];
  showAllFiles: boolean;
}

interface GeneratedFileDetailsContent {
  declarationsByFileId: ReadonlyMap<string, GraphPayloadItemNode[]>;
  hasToShowPlaceholder: boolean;
  hasToShowVirtualList: boolean;
  hasWarnings: boolean;
  relationsByFileId: ReadonlyMap<string, GeneratedFileRelations>;
  scrollBehavior: ScrollBehavior;
  selectedLineByFileId: ReadonlyMap<string, number>;
  selectedFileIds: ReadonlySet<string>;
  uniqueWarningLogs: GraphPayloadLog[];
  visibleDirectories: GraphPayloadDirectoryNode[];
  visibleFiles: GraphPayloadGroupNode[];
}

function mapSelectedNodeToGeneratedLine(
  node: GraphPayloadNode | undefined,
  selectedGeneratedLine?: number,
): Array<[string, number]> {
  if (node?.data.kind === 'item' && node.parentId) {
    return [[node.parentId, selectedGeneratedLine ?? node.data.line ?? 1]];
  }

  return node?.data.kind === 'group' ? [[node.id, 1]] : [];
}

export function useGeneratedFileDetailsContent({
  explicitSelectedNodeIds,
  focusedWarning,
  graph,
  referenceSelection,
  selectedGeneratedLine,
  selectedNodeIds,
  showAllFiles,
}: GeneratedFileDetailsContentOptions): GeneratedFileDetailsContent {
  const {
    selectedFileIds,
    visibleFiles,
    visibleFileIds,
  } = useVisibleFiles(
    graph.nodes,
    selectedNodeIds,
    showAllFiles,
  );

  const visibleDirectories = useVisibleDirectories(
    graph.nodes,
    explicitSelectedNodeIds,
    showAllFiles,
  );

  const declarationsByFileId = useMemo(() => (
    getGeneratedDeclarationsByFileId(graph.nodes)
  ), [graph.nodes]);

  const nodesById = useMemo(() => new Map(
    graph.nodes.map((node): [string, GraphPayloadNode] => [node.id, node]),
  ), [graph.nodes]);

  const relationsByFileId = useMemo(() => (
    getGeneratedFileRelations(graph.edges, nodesById)
  ), [
    graph.edges,
    nodesById,
  ]);

  const selectedLineByFileId = useMemo(() => {
    const selectedLines = new Map(explicitSelectedNodeIds.flatMap((id) => (
      mapSelectedNodeToGeneratedLine(nodesById.get(id), selectedGeneratedLine)
    )));

    if (referenceSelection) {
      const { fileId, line } = referenceSelection;

      selectedLines.set(fileId, line);
    }

    return selectedLines;
  }, [
    explicitSelectedNodeIds,
    nodesById,
    selectedGeneratedLine,
    referenceSelection,
  ]);

  const warningLogs = useWarningLogs(
    graph.nodes,
    visibleFileIds,
    graph.logs,
    showAllFiles,
  );

  const uniqueWarningLogs = useUniqueWarningLogs(
    warningLogs,
    focusedWarning,
  );

  const hasWarnings = uniqueWarningLogs.length > 0;
  const hasToShowVirtualList = visibleFiles.length > 0
    || visibleDirectories.length > 0
    || hasWarnings;
  const hasToShowPlaceholder = visibleFiles.length === 0
    && visibleDirectories.length === 0;

  const scrollBehavior: ScrollBehavior = visibleFiles.length <= smoothScrollFileLimit
    ? 'smooth'
    : 'instant';

  return {
    declarationsByFileId,
    hasToShowPlaceholder,
    hasToShowVirtualList,
    hasWarnings,
    relationsByFileId,
    scrollBehavior,
    selectedLineByFileId,
    selectedFileIds,
    uniqueWarningLogs,
    visibleDirectories,
    visibleFiles,
  };
}
