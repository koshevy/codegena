import type { GraphPayload } from '@codegena/graph-core';
import type { GeneratedFileDetailsScope } from '@codegena/playground-ui/preferences';
import { PanelHeader, PanelHeaderToolbar } from '@codegena/ui-unified/panels';
import { FileCodeCorner } from 'lucide-react';
import { type ReactElement, useCallback, useMemo } from 'react';

import { DownloadAllButton, useDownloadAllArchive } from './download-all-button';
import {
  PlaygroundGeneratedFileDetailsDirectoryNotice,
} from './playground-generated-file-details-directory-notice';
import { useContextMenuItems } from './use-context-menu-items';
import { useToolbarButtons } from './use-toolbar-buttons';
import { GeneratedOutputCounts } from '../generated-output-counts';

interface PlaygroundGeneratedFileDetailsHeaderProps {
  directoryCount: number;
  explicitSelectedNodeIds: string[];
  fileCount: number;
  graph: GraphPayload;
  onHide?: () => void;
  onScopeChange: (scope: GeneratedFileDetailsScope) => void;
  scope: GeneratedFileDetailsScope;
}

export function PlaygroundGeneratedFileDetailsHeader({
  directoryCount,
  explicitSelectedNodeIds,
  fileCount,
  graph,
  onHide,
  onScopeChange,
  scope,
}: PlaygroundGeneratedFileDetailsHeaderProps): ReactElement {
  const contextMenuItems = useContextMenuItems(onHide);
  const toolbarButtons = useToolbarButtons();

  const {
    isPending,
    onDownload,
  } = useDownloadAllArchive(graph);

  const hasHiddenNestedDirectories = useMemo(() => {
    if (scope !== 'all') {
      return false;
    }

    const selectedIds = new Set(explicitSelectedNodeIds);

    return graph.nodes.some((node) => (
      node.data.kind === 'directory'
      && node.parentId !== undefined
      && selectedIds.has(node.parentId)
    ));
  }, [
    explicitSelectedNodeIds,
    graph.nodes,
    scope,
  ]);

  const handleShowSelected = useCallback((): void => {
    onScopeChange('selected');
  }, [onScopeChange]);

  const hasToShowCounts = fileCount > 1 || directoryCount > 0;
  const renderedCounts = hasToShowCounts && (
    <GeneratedOutputCounts
      directoryCount={directoryCount || undefined}
      fileCount={fileCount || undefined}
      labelSuffix="shown in Generated file details"
    />
  );

  const renderedDirectoryNotice = hasHiddenNestedDirectories && (
    <PlaygroundGeneratedFileDetailsDirectoryNotice onClick={handleShowSelected} />
  );

  return (
    <PanelHeader
      actions={(
        <>
          {renderedDirectoryNotice}
          <DownloadAllButton
            isPending={isPending}
            onClick={onDownload}
          />
          <PanelHeaderToolbar
            ariaLabel="Generated file details scope"
            onChange={onScopeChange}
            options={toolbarButtons}
            value={scope}
          />
        </>
      )}
      afterTitle={renderedCounts}
      contextMenuItems={contextMenuItems}
      icon={(
        <FileCodeCorner
          aria-hidden
          size={18}
        />
      )}
      title="Generated file details"
    />
  );
}
