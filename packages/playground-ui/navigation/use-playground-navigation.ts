import type {
  GraphPayload,
  GraphPayloadLog,
  GraphPayloadNode,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';
import type {
  GeneratedFileExternalReferenceHandler,
  GeneratedFileReferenceSelection,
} from '@codegena/playground-ui/generated-file-details';
import type { PlaygroundPreferences } from '@codegena/playground-ui/preferences';

import { useExternalReferenceNavigation } from './use-external-reference-navigation';
import { useNavigateToSource } from './use-navigate-to-source';
import {
  usePlaygroundDetailsFileSelection,
} from './use-playground-details-file-selection';
import { usePlaygroundDetailsScope } from './use-playground-details-scope';
import { usePlaygroundNavigationState } from './use-playground-navigation-state';
import { useRevealNode } from './use-reveal-node';
import { useRevealWarning } from './use-reveal-warning';
import { useSelectChange } from './use-select-change';
import { useShowWarnings } from './use-show-warnings';

interface PlaygroundNavigation {
  explicitSelectedNodeIds: string[];
  focusRevision: number;
  focusedWarning?: GraphPayloadLog;
  focusedFileId?: string;
  handleExternalReferenceClick: GeneratedFileExternalReferenceHandler;
  handleGeneratedSelectionChange: ReturnType<typeof usePlaygroundDetailsScope>;
  handleNavigateToSource: (
    location: GraphPayloadSourceLocation,
    generatedDeclarationId?: string,
    generatedLine?: number,
  ) => void;
  handleRevealNode: (nodeId: string) => void;
  handleRevealWarning: (log: GraphPayloadLog) => void;
  handleSelectChange: (
    ids: string[],
    selectedNodeId?: string,
    shouldRevealFile?: boolean,
    explicitIds?: string[],
  ) => void;
  handleSelectFileFromDetails: ReturnType<typeof usePlaygroundDetailsFileSelection>;
  handleShowWarnings: (log: GraphPayloadLog) => void;
  highlightFocusedWarning: boolean;
  implicitSelectedNodeIds: string[];
  navigationTarget?: GraphPayloadSourceLocation;
  referenceSelection?: GeneratedFileReferenceSelection;
  selectedGeneratedLine?: number;
  selectedNodeIds: string[];
}

interface PlaygroundNavigationOptions {
  graph: GraphPayload;
  hasRestoredLayout: boolean;
  onLogVisited: (log: GraphPayloadLog) => void;
  onNodeVisited: (node: GraphPayloadNode) => void;
  preferences: Pick<PlaygroundPreferences, 'detailsScope' | 'sortMode'>;
  setDetailsScope?: (scope: PlaygroundPreferences['detailsScope']) => void;
  showBothPanels: () => void;
  showDetailsPanel: () => void;
  showSourcePanel: () => void;
  sourceOpen: boolean;
}

export function usePlaygroundNavigation({
  graph,
  hasRestoredLayout,
  onLogVisited,
  onNodeVisited,
  preferences: { detailsScope, sortMode },
  setDetailsScope,
  showBothPanels,
  showDetailsPanel,
  showSourcePanel,
  sourceOpen,
}: PlaygroundNavigationOptions): PlaygroundNavigation {
  const state = usePlaygroundNavigationState(hasRestoredLayout);

  const handleNavigateToSource = useNavigateToSource({
    graph,
    isSourceOpen: sourceOpen,
    onNodeVisited,
    showSourcePanel,
    state,
  });

  const handleSelectChange = useSelectChange({
    graph,
    onNodeVisited,
    showBothPanels,
    sortMode,
    state,
  });

  const handleGeneratedSelectionChange = usePlaygroundDetailsScope(
    handleSelectChange, detailsScope,
  );

  const handleSelectFileFromDetails = usePlaygroundDetailsFileSelection({
    explicitSelectedNodeIds: state.explicitSelectedNodeIds,
    graph,
    onSelectChange: handleSelectChange,
    shouldRevealFile: detailsScope === 'all',
  });

  const handleExternalReferenceClick = useExternalReferenceNavigation(
    graph,
    state,
    handleSelectFileFromDetails,
    setDetailsScope,
  );

  const handleRevealNode = useRevealNode({
    graph,
    onNodeVisited,
    showDetailsPanel,
    state,
  });

  const handleShowWarnings = useShowWarnings(
    onLogVisited,
    showDetailsPanel,
    state,
  );

  const handleRevealWarning = useRevealWarning(
    graph,
    handleRevealNode,
    handleShowWarnings,
  );

  return {
    explicitSelectedNodeIds: state.explicitSelectedNodeIds,
    focusRevision: state.focusRevision,
    focusedWarning: state.focusedWarning,
    focusedFileId: state.focusedFileId,
    handleExternalReferenceClick,
    handleGeneratedSelectionChange,
    handleNavigateToSource,
    handleRevealNode,
    handleRevealWarning,
    handleSelectChange,
    handleSelectFileFromDetails,
    handleShowWarnings,
    highlightFocusedWarning: state.highlightFocusedWarning,
    implicitSelectedNodeIds: state.implicitSelectedNodeIds,
    navigationTarget: state.navigationTarget,
    referenceSelection: state.referenceSelection,
    selectedGeneratedLine: state.selectedGeneratedLine,
    selectedNodeIds: state.selectedNodeIds,
  };
}
