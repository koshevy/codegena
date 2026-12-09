import { useThemedScrollArea } from '@codegena/ui-unified/scrolling';
import Box from '@mui/material/Box';
import clsx from 'clsx';
import {
  type ReactElement,
  useCallback,
  useId,
  useRef,
  useState,
} from 'react';

import { GeneratedFileDetailsFile } from './file';
import type { GeneratedFileDetailsProps } from './generated-file-details.props';
import {
  generatedFileDetailsClasses,
  GeneratedFileDetailsContainerStyles,
  GeneratedFileDetailsStyles,
} from './generated-file-details.styles';
import { GeneratedFileDetailsPlaceholder } from './placeholder';
import { useGeneratedFileDetailsContent } from './use-generated-file-details-content';
import { VirtualFiles, type VirtualFilesHandle } from './virtual-files';
import { GeneratedFileDetailsWarningShortcut } from './warning-shortcut';

const emptySelectedNodeIds: string[] = [];

export function GeneratedFileDetails({
  detailsOpen = false,
  explicitSelectedNodeIds = emptySelectedNodeIds,
  focusRevision = 0,
  focusedFileId,
  focusedWarning,
  graph,
  highlightFocusedWarning = false,
  initialScrollSnapshot,
  onExternalReferenceClick,
  onNavigateToSource,
  onSelectFile,
  onSelectRelatedFiles,
  onSelectDirectory,
  onScrollSnapshotChange,
  onShowAllFiles,
  referenceSelection,
  renderHeader,
  scrollAnchor = 'start',
  selectedGeneratedLine,
  selectedNodeIds,
  showAllFiles = false,
  scrollMode = 'element',
  sourceSchemaText,
}: GeneratedFileDetailsProps): ReactElement {
  const descriptionId = useId();
  const scrollHostRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);
  const [hasVisibleWarning, setHasVisibleWarning] = useState(false);
  const virtualFilesRef = useRef<VirtualFilesHandle>(null);

  const setRootRef = useCallback((element: HTMLDivElement | null): void => {
    rootRef.current = element;
    setScrollElement(element);
  }, []);

  const {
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
  } = useGeneratedFileDetailsContent({
    explicitSelectedNodeIds,
    focusedWarning,
    graph,
    referenceSelection,
    selectedGeneratedLine,
    selectedNodeIds,
    showAllFiles,
  });

  const scrollToWarnings = useCallback((): void => {
    virtualFilesRef.current?.scrollToWarnings();
  }, []);

  const isWindowScroll = scrollMode === 'window';
  const hasSingleSelectedFile = !showAllFiles && !isWindowScroll
    && !hasWarnings && visibleDirectories.length === 0 && visibleFiles.length === 1;
  const singleFile = hasSingleSelectedFile ? visibleFiles[0] : undefined;

  useThemedScrollArea(scrollHostRef, rootRef, {
    enabled: !isWindowScroll && !hasSingleSelectedFile,
  });

  const hasToShowHasWarningButton = hasWarnings && !hasVisibleWarning;
  const hasToShowFileList = hasToShowVirtualList && !hasSingleSelectedFile;

  const renderedHeader = renderHeader?.(visibleFiles.length, visibleDirectories.length);

  const renderedSingleFile = singleFile && (
    <GeneratedFileDetailsFile
      declarations={declarationsByFileId.get(singleFile.id)}
      file={singleFile}
      fillsPanel
      isOnlyFile
      key={singleFile.id}
      onExternalReferenceClick={onExternalReferenceClick}
      onNavigateToSource={onNavigateToSource}
      onSelectRelatedFiles={onSelectRelatedFiles}
      relations={relationsByFileId.get(singleFile.id)}
      selectedLine={selectedLineByFileId.get(singleFile.id)}
    />
  );

  const renderedPlaceholder = hasToShowPlaceholder && (
    <GeneratedFileDetailsPlaceholder onShowAllFiles={onShowAllFiles} />
  );

  const renderedVirtualList = hasToShowFileList && (
    <Box className={generatedFileDetailsClasses.files}>
      <VirtualFiles
        declarationsByFileId={declarationsByFileId}
        detailsOpen={detailsOpen}
        directories={visibleDirectories}
        focusRevision={focusRevision}
        files={visibleFiles}
        focusedFileId={focusedFileId}
        focusedWarning={focusedWarning}
        highlightFocusedWarning={highlightFocusedWarning}
        initialScrollSnapshot={initialScrollSnapshot}
        logs={uniqueWarningLogs}
        onExternalReferenceClick={onExternalReferenceClick}
        onNavigateToSource={onNavigateToSource}
        onSelectFile={onSelectFile}
        onSelectRelatedFiles={onSelectRelatedFiles}
        onSelectDirectory={onSelectDirectory}
        onScrollSnapshotChange={onScrollSnapshotChange}
        onWarningVisibilityChange={setHasVisibleWarning}
        ref={virtualFilesRef}
        relationsByFileId={relationsByFileId}
        scrollAnchor={scrollAnchor}
        scrollBehavior={scrollBehavior}
        scrollElement={scrollElement}
        scrollMode={scrollMode}
        selectedLineByFileId={selectedLineByFileId}
        selectedFileIds={selectedFileIds}
        showAllFiles={showAllFiles}
        sourceSchemaText={sourceSchemaText}
      />
    </Box>
  );

  const renderedWarningShortcut = hasToShowHasWarningButton && (
    <GeneratedFileDetailsWarningShortcut
      isWindowScroll={isWindowScroll}
      onClick={scrollToWarnings}
    />
  );

  const renderedSingleFileDescription = hasSingleSelectedFile && (
    <span
      hidden
      id={descriptionId}
    >
      Single selected file
    </span>
  );

  const renderedDetails = (
    <GeneratedFileDetailsContainerStyles
      className={clsx({
        [generatedFileDetailsClasses.container]: true,
        [generatedFileDetailsClasses.windowScroll]: isWindowScroll,
      })}
      ref={scrollHostRef}
    >
      <GeneratedFileDetailsStyles
        aria-describedby={hasSingleSelectedFile ? descriptionId : undefined}
        aria-label="Generated file details"
        className={clsx({
          [generatedFileDetailsClasses.root]: true,
          [generatedFileDetailsClasses.singleFile]: hasSingleSelectedFile,
          [generatedFileDetailsClasses.windowScroll]: isWindowScroll,
        })}
        ref={setRootRef}
        role="region"
      >
        {renderedPlaceholder}
        {renderedSingleFile}
        {renderedVirtualList}
      </GeneratedFileDetailsStyles>
      {renderedWarningShortcut}
      {renderedSingleFileDescription}
    </GeneratedFileDetailsContainerStyles>
  );

  return (
    <>
      {renderedHeader}
      {renderedDetails}
    </>
  );
}
