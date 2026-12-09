import type {
  GraphPayload,
  GraphPayloadLog,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';
import {
  GeneratedFileDetails,
  type GeneratedFileExternalReferenceHandler,
  type GeneratedFileReferenceSelection,
  type GeneratedFileRelatedSelectionHandler,
} from '@codegena/playground-ui/generated-file-details';
import type { GeneratedFileDetailsScope } from '@codegena/playground-ui/preferences';
import { type ReactElement, useCallback } from 'react';

import {
  PlaygroundGeneratedFileDetailsHeader,
} from './playground-generated-file-details-header';

interface PlaygroundGeneratedFileDetailsProps {
  detailsOpen: boolean;
  explicitSelectedNodeIds: string[];
  focusRevision: number;
  focusedWarning?: GraphPayloadLog;
  focusedFileId?: string;
  // todo: GraphPayload is redundant for this level.
  //       Move handle of download button clickto higher level.
  graph: GraphPayload;
  onExternalReferenceClick: GeneratedFileExternalReferenceHandler;
  highlightFocusedWarning: boolean;
  onNavigateToSource: (
    location: GraphPayloadSourceLocation,
    generatedDeclarationId?: string,
  ) => void;
  onSelectDirectory: (directoryId: string) => void;
  onSelectFile: (fileId: string, isShiftSelection: boolean) => void;
  onSelectRelatedFiles: GeneratedFileRelatedSelectionHandler;
  referenceSelection?: GeneratedFileReferenceSelection;
  onHide?: () => void;
  onScopeChange: (scope: GeneratedFileDetailsScope) => void;
  scope: GeneratedFileDetailsScope;
  selectedGeneratedLine?: number;
  selectedNodeIds: string[];
  sourceSchemaText: string;
}

export function PlaygroundGeneratedFileDetails({
  detailsOpen,
  explicitSelectedNodeIds,
  focusRevision,
  focusedWarning,
  focusedFileId,
  graph,
  onExternalReferenceClick,
  highlightFocusedWarning,
  onNavigateToSource,
  onSelectDirectory,
  onSelectFile,
  onSelectRelatedFiles,
  referenceSelection,
  onHide,
  onScopeChange,
  scope,
  selectedGeneratedLine,
  selectedNodeIds,
  sourceSchemaText,
}: PlaygroundGeneratedFileDetailsProps): ReactElement {
  const hasToShowAllFiles = scope === 'all';

  const handleShowAll = useCallback((): void => {
    onScopeChange('all');
  }, [onScopeChange]);

  const renderHeader = useCallback((
    fileCount: number,
    directoryCount: number,
  ): ReactElement => (
    <PlaygroundGeneratedFileDetailsHeader
      directoryCount={directoryCount}
      explicitSelectedNodeIds={explicitSelectedNodeIds}
      fileCount={fileCount}
      graph={graph}
      onHide={onHide}
      onScopeChange={onScopeChange}
      scope={scope}
    />
  ), [
    explicitSelectedNodeIds,
    graph,
    onHide,
    onScopeChange,
    scope,
  ]);

  return (
    <GeneratedFileDetails
      detailsOpen={detailsOpen}
      explicitSelectedNodeIds={explicitSelectedNodeIds}
      focusRevision={focusRevision}
      focusedWarning={focusedWarning}
      focusedFileId={focusedFileId}
      graph={graph}
      highlightFocusedWarning={highlightFocusedWarning}
      onExternalReferenceClick={onExternalReferenceClick}
      onNavigateToSource={onNavigateToSource}
      onSelectDirectory={onSelectDirectory}
      onSelectFile={onSelectFile}
      onSelectRelatedFiles={onSelectRelatedFiles}
      onShowAllFiles={handleShowAll}
      referenceSelection={referenceSelection}
      renderHeader={renderHeader}
      selectedGeneratedLine={selectedGeneratedLine}
      selectedNodeIds={selectedNodeIds}
      showAllFiles={hasToShowAllFiles}
      sourceSchemaText={sourceSchemaText}
    />
  );
}
