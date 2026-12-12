import type {
  GraphPayloadGroupNode,
  GraphPayloadDirectoryNode,
  GraphPayloadItemNode,
  GraphPayloadLog,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';

import type { VirtualFilesScrollSnapshot } from './virtual-files.types';
import type {
  GeneratedFileExternalReferenceHandler,
} from '../generated-file-reference-selection';
import type {
  GeneratedFileRelatedSelectionHandler,
} from '../generated-file-related-selection-handler';
import type { GeneratedFileRelations } from '../get-generated-file-relations';

export interface VirtualFilesProps {
  declarationsByFileId: ReadonlyMap<string, GraphPayloadItemNode[]>;
  detailsOpen: boolean;
  directories: GraphPayloadDirectoryNode[];
  focusRevision: number;
  files: GraphPayloadGroupNode[];
  focusedWarning?: GraphPayloadLog;
  focusedFileId?: string;
  highlightFocusedWarning: boolean;
  initialScrollSnapshot?: VirtualFilesScrollSnapshot;
  logs: GraphPayloadLog[];
  onExternalReferenceClick?: GeneratedFileExternalReferenceHandler;
  onNavigateToSource?: (
    location: GraphPayloadSourceLocation,
    generatedDeclarationId?: string,
  ) => void;
  onSelectFile?: (fileId: string, isShiftSelection: boolean) => void;
  onSelectRelatedFiles?: GeneratedFileRelatedSelectionHandler;
  onSelectDirectory?: (directoryId: string) => void;
  onScrollSnapshotChange?: (snapshot: VirtualFilesScrollSnapshot) => void;
  onWarningVisibilityChange: (isVisible: boolean) => void;
  selectedFileIds: ReadonlySet<string>;
  relationsByFileId: ReadonlyMap<string, GeneratedFileRelations>;
  scrollAnchor: 'start' | 'end';
  scrollBehavior: ScrollBehavior;
  scrollElement: HTMLDivElement | null;
  scrollMode: 'element' | 'window';
  selectedLineByFileId: ReadonlyMap<string, number>;
  showAllFiles: boolean;
  sourceSchemaText: string;
}
