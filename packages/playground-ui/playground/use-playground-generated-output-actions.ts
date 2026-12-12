import {
  type GraphPayload,
  type GraphPayloadLog,
  type GraphPayloadSourceLocation,
  getGraphSelectionState,
} from '@codegena/graph-core';
import type {
  GeneratedFileRelatedSelectionHandler,
} from '@codegena/playground-ui/generated-file-details';
import type { usePlaygroundNavigation } from '@codegena/playground-ui/navigation';
import { useCallback } from 'react';

import type { GeneratedOutputExpansion } from './generated-output';
import {
  usePlaygroundGeneratedOutputExpansion,
} from './use-playground-generated-output-expansion';

interface GeneratedOutputActionsOptions {
  graph: GraphPayload;
  onNavigateToSource: (
    location: GraphPayloadSourceLocation,
    declarationId?: string,
  ) => void;
  onSelectChange: (
    ids: string[],
    selectedNodeId?: string,
    shouldRevealFile?: boolean,
    explicitIds?: string[],
  ) => void;
  onSelectFileFromDetails: ReturnType<
    typeof usePlaygroundNavigation
  >['handleSelectFileFromDetails'];
  onShowWarnings: (log: GraphPayloadLog) => void;
  setDetailsScope: (scope: 'all' | 'selected') => void;
  showBothPanels: () => void;
  showDetailsPanel: () => void;
}

export function usePlaygroundGeneratedOutputActions({
  graph,
  onNavigateToSource,
  onSelectChange,
  onSelectFileFromDetails,
  onShowWarnings,
  setDetailsScope,
  showBothPanels,
  showDetailsPanel,
}: GeneratedOutputActionsOptions): {
  expansion: GeneratedOutputExpansion;
  handleGeneratedWarningClick: (log: GraphPayloadLog) => void;
  handleSelectRelatedFiles: GeneratedFileRelatedSelectionHandler;
  revealDeclarationFromGlyph: (
    nodeId: string,
    wasExplicitlySelected: boolean,
  ) => void;
  revealDetails: (nodeId: string, scope: 'all' | 'selected') => void;
  revealInSpecification: (nodeId: string) => void;
} {
  const {
    expansion,
    expandFilePaths,
  } = usePlaygroundGeneratedOutputExpansion(graph);

  const handleSelectRelatedFiles = useCallback<GeneratedFileRelatedSelectionHandler>((
    fileId,
    relatedFileIds,
  ): void => {
    onSelectFileFromDetails(fileId, false, relatedFileIds, () => {
      expandFilePaths([fileId, ...relatedFileIds]);
      setDetailsScope('selected');
    });
  }, [
    expandFilePaths,
    onSelectFileFromDetails,
    setDetailsScope,
  ]);

  const handleGeneratedWarningClick = useCallback((log: GraphPayloadLog): void => {
    setDetailsScope('selected');
    onShowWarnings(log);
  }, [
    onShowWarnings,
    setDetailsScope,
  ]);

  const revealDeclarationFromGlyph = useCallback((
    nodeId: string,
    wasExplicitlySelected: boolean,
  ): void => {
    showBothPanels();

    if (!wasExplicitlySelected) {
      return;
    }

    const node = graph.nodes.find(({ id }) => id === nodeId);

    if (node?.data.kind === 'item') {
      onNavigateToSource(node.data.sourceLocation);
    }
  }, [
    graph.nodes,
    onNavigateToSource,
    showBothPanels,
  ]);

  const revealDetails = useCallback((
    nodeId: string,
    scope: 'all' | 'selected',
  ): void => {
    const activeIds = getGraphSelectionState(
      graph,
      new Set([nodeId]),
    ).activeNodeIds;

    onSelectChange([...activeIds], nodeId, scope === 'all', [nodeId]);
    setDetailsScope(scope);
    showDetailsPanel();
  }, [
    graph,
    onSelectChange,
    setDetailsScope,
    showDetailsPanel,
  ]);

  const revealInSpecification = useCallback((nodeId: string): void => {
    const node = graph.nodes.find(({ id }) => id === nodeId);

    if (node?.data.kind === 'item') {
      onNavigateToSource(node.data.sourceLocation, nodeId);
    }
  }, [
    graph.nodes,
    onNavigateToSource,
  ]);

  return {
    expansion,
    handleGeneratedWarningClick,
    handleSelectRelatedFiles,
    revealDeclarationFromGlyph,
    revealDetails,
    revealInSpecification,
  };
}
