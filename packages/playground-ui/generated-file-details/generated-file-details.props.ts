import type {
  GraphPayload,
  GraphPayloadLog,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';
import type { ReactNode } from 'react';

import type {
  GeneratedFileExternalReferenceHandler,
  GeneratedFileReferenceSelection,
} from './generated-file-reference-selection';
import type {
  GeneratedFileRelatedSelectionHandler,
} from './generated-file-related-selection-handler';
import type { VirtualFilesScrollSnapshot } from './virtual-files';

export interface GeneratedFileDetailsProps {
  detailsOpen?: boolean;
  explicitSelectedNodeIds?: string[];
  focusRevision?: number;
  focusedWarning?: GraphPayloadLog;
  focusedFileId?: string;
  graph: GraphPayload;
  highlightFocusedWarning?: boolean;
  initialScrollSnapshot?: VirtualFilesScrollSnapshot;
  onExternalReferenceClick?: GeneratedFileExternalReferenceHandler;
  onNavigateToSource?: (
    location: GraphPayloadSourceLocation,
    generatedDeclarationId?: string,
  ) => void;
  onSelectFile?: (fileId: string, isShiftSelection: boolean) => void;
  onSelectRelatedFiles?: GeneratedFileRelatedSelectionHandler;
  onSelectDirectory?: (directoryId: string) => void;
  onScrollSnapshotChange?: (snapshot: VirtualFilesScrollSnapshot) => void;
  onShowAllFiles?: () => void;
  referenceSelection?: GeneratedFileReferenceSelection;
  /**
   * Renders a header with the counts for the current scope.
   */
  renderHeader?: (fileCount: number, directoryCount: number) => ReactNode;
  scrollAnchor?: 'start' | 'end';
  selectedGeneratedLine?: number;
  selectedNodeIds: string[];
  showAllFiles?: boolean;
  scrollMode?: 'element' | 'window';
  sourceSchemaText: string;
}
