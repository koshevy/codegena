import type { GraphPayload, GraphPayloadLog } from '@codegena/graph-core';
import type {
  GeneratedFileReferenceSelection,
} from '@codegena/playground-ui/generated-file-details';
import type { GeneratedFileSortMode, GeneratedView }
  from '@codegena/playground-ui/preferences';
import type { Dispatch, SetStateAction } from 'react';

export interface GeneratedOutputExpansion {
  expandedDirectoryIds: Set<string>;
  expandedFileIds: string[];
  setExpandedDirectoryIds: Dispatch<SetStateAction<Set<string>>>;
  setExpandedFileIds: Dispatch<SetStateAction<string[]>>;
}

export interface PlaygroundGeneratedOutputProps {
  detailsOpen: boolean;
  detailsScope: 'all' | 'selected';
  expansion: GeneratedOutputExpansion;
  generatedView: GeneratedView;
  graph: GraphPayload;
  hasSidePanels: boolean;
  implicitSelectedNodeIds: string[];
  onGeneratedViewChange: (view: GeneratedView) => void;
  onDeclarationGlyphClick: (nodeId: string, wasExplicitlySelected: boolean) => void;
  onRevealInSpecification: (nodeId: string) => void;
  onSelectChange: (
    ids: string[],
    selectedNodeId?: string,
    isShiftSelection?: boolean,
    explicitSelectionCount?: number,
    explicitSelectedNodeIds?: string[],
  ) => void;
  onShowInDetails: (nodeId: string, scope: 'all' | 'selected') => void;
  onShowSource: () => void;
  onSortModeChange: (sortMode: GeneratedFileSortMode) => void;
  onToggleDetails: () => void;
  onWarningClick: (log: GraphPayloadLog) => void;
  referenceSelection?: GeneratedFileReferenceSelection;
  selectedNodeIds: string[];
  sortMode: GeneratedFileSortMode;
  sourceOpen: boolean;
}
