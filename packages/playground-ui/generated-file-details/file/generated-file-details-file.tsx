import type {
  GraphPayloadGroupNode,
  GraphPayloadItemNode,
  GraphPayloadSourceLocation,
} from '@codegena/graph-core';
import { useCopyTextWithNotification } from '@codegena/playground-ui/clipboard';
import { downloadTextFile } from '@codegena/playground-ui/download-files';
import { FileDetailsHeader } from '@codegena/ui-unified/files';
import {
  ProgrammingLanguageIcon,
  resolveProgrammingLanguage,
} from '@codegena/ui-unified/icons';
import { PanelIconAction } from '@codegena/ui-unified/panels';
import useMediaQuery from '@mui/material/useMediaQuery';
import clsx from 'clsx';
import { Copy, Download } from 'lucide-react';
import {
  type ReactElement,
  type MouseEvent,
  type Ref,
  useCallback,
} from 'react';

import { GeneratedFileDetailsEditor } from './generated-file-details-editor';
import {
  generatedFileDetailsFileClasses,
  GeneratedFileDetailsFileStyles,
} from './generated-file-details-file.styles';
import { GeneratedFileRelationsMenu } from './generated-file-relations-menu';
import type {
  GeneratedFileExternalReferenceHandler,
} from '../generated-file-reference-selection';
import type {
  GeneratedFileRelatedSelectionHandler,
} from '../generated-file-related-selection-handler';
import type { GeneratedFileRelations } from '../get-generated-file-relations';

const emptyDeclarations: GraphPayloadItemNode[] = [];

interface GeneratedFileDetailsFileProps {
  declarations?: GraphPayloadItemNode[];
  editorHeight?: number;
  fillsPanel?: boolean;
  file: GraphPayloadGroupNode;
  isOnlyFile: boolean;
  isScrolling?: boolean;
  isSelected?: boolean;
  onExternalReferenceClick?: GeneratedFileExternalReferenceHandler;
  onNavigateToSource?: (
    location: GraphPayloadSourceLocation,
    generatedDeclarationId?: string,
  ) => void;
  onSelectFile?: (fileId: string, isShiftSelection: boolean) => void;
  onSelectRelatedFiles?: GeneratedFileRelatedSelectionHandler;
  ref?: Ref<HTMLDivElement>;
  relations?: GeneratedFileRelations;
  selectedLine?: number;
}

export function GeneratedFileDetailsFile({
  declarations = emptyDeclarations,
  editorHeight = 32,
  fillsPanel = false,
  file,
  isOnlyFile,
  isScrolling = false,
  isSelected = false,
  onExternalReferenceClick,
  onNavigateToSource,
  onSelectFile,
  onSelectRelatedFiles,
  ref,
  relations,
  selectedLine,
}: GeneratedFileDetailsFileProps): ReactElement {
  const programmingLanguage = file.data.programmingLanguage ?? 'TypeScript';
  const copyText = useCopyTextWithNotification();
  const usesTouchScrolling = useMediaQuery('(hover: none) and (pointer: coarse)');
  const usesNativeEditor = usesTouchScrolling && !fillsPanel;
  const needsScrollInset = usesTouchScrolling && fillsPanel;

  const handleCopyFile = useCallback((): void => {
    void copyText({
      failureMessage: `Could not copy ${file.data.fileName}`,
      successMessage: `${file.data.fileName} copied`,
      text: file.data.text,
    });
  }, [
    copyText,
    file.data.fileName,
    file.data.text,
  ]);

  const handleDownloadFile = useCallback((): void => {
    downloadTextFile(file.data.fileName, file.data.text);
  }, [
    file.data.fileName,
    file.data.text,
  ]);

  const handleSelectFile = useCallback((
    event: MouseEvent<HTMLButtonElement>,
  ): void => {
    onSelectFile?.(file.id, event.shiftKey);
  }, [
    file.id,
    onSelectFile,
  ]);

  const selectFileLabel = `Toggle selection of ${file.data.fileName} in generated output`;

  const canExploreRelations = relations && onSelectRelatedFiles;

  const renderedRelations = canExploreRelations && (
    <GeneratedFileRelationsMenu
      fileId={file.id}
      fileName={file.data.fileName}
      onSelectRelatedFiles={onSelectRelatedFiles}
      relations={relations}
    />
  );

  const renderedActions = (
    <>
      {renderedRelations}
      <PanelIconAction
        icon={Copy}
        label={`Copy ${file.data.fileName}`}
        iconSize={16}
        onClick={handleCopyFile}
      />
      <PanelIconAction
        icon={Download}
        label={`Download ${file.data.fileName}`}
        iconSize={16}
        onClick={handleDownloadFile}
      />
    </>
  );

  return (
    <GeneratedFileDetailsFileStyles
      className={clsx({
        [generatedFileDetailsFileClasses.root]: true,
        [generatedFileDetailsFileClasses.fillsPanel]: fillsPanel,
        [generatedFileDetailsFileClasses.singleFile]: isOnlyFile,
        [generatedFileDetailsFileClasses.selected]: isSelected,
      })}
      data-native-editor={usesNativeEditor || undefined}
      ref={ref}
    >
      <FileDetailsHeader
        actions={renderedActions}
        ariaLabel={selectFileLabel}
        icon={(
          <ProgrammingLanguageIcon
            language={resolveProgrammingLanguage(programmingLanguage)}
          />
        )}
        isSelected={isSelected}
        name={file.data.fileName}
        onSelect={onSelectFile ? handleSelectFile : undefined}
        tooltipTitle={file.data.fileName}
      />
      <GeneratedFileDetailsEditor
        declarations={declarations}
        editorHeight={editorHeight}
        file={file}
        fillsPanel={fillsPanel}
        isScrolling={isScrolling}
        onNavigateToSource={onNavigateToSource}
        onExternalReferenceClick={onExternalReferenceClick}
        selectedLine={selectedLine}
        needsScrollInset={needsScrollInset}
        usesNativeEditor={usesNativeEditor}
      />
    </GeneratedFileDetailsFileStyles>
  );
}
