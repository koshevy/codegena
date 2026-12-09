import type { GraphPayload } from '@codegena/graph-core';
import type {
  GeneratedFileExternalReferenceHandler,
} from '@codegena/playground-ui/generated-file-details';
import type { GeneratedFileDetailsScope } from '@codegena/playground-ui/preferences';
import {
  getNpmPackageName,
  isRelativeModuleSpecifier,
} from '@codegena/ui-unified/code-editor';
import { useCallback, useContext } from 'react';

import { FileReferenceResolutionContext } from './file-reference-resolution-context';
import { findLocalFileReference } from './find-local-file-reference';
import type {
  usePlaygroundDetailsFileSelection,
} from './use-playground-details-file-selection';
import type { PlaygroundNavigationState } from './use-playground-navigation-state';

export function useExternalReferenceNavigation(
  graph: GraphPayload,
  {
    selectedNodeIds,
    setReferenceSelection,
  }: Pick<PlaygroundNavigationState, 'selectedNodeIds' | 'setReferenceSelection'>,
  handleSelectFileFromDetails: ReturnType<typeof usePlaygroundDetailsFileSelection>,
  setDetailsScope?: (scope: GeneratedFileDetailsScope) => void,
): GeneratedFileExternalReferenceHandler {
  const resolution = useContext(FileReferenceResolutionContext);

  const showSelectedFiles = useCallback((): void => {
    setDetailsScope?.('selected');
  }, [setDetailsScope]);

  return useCallback((fromFileId, { line, moduleSpecifier }): void => {
    const isRelative = isRelativeModuleSpecifier(moduleSpecifier);

    const file = isRelative
      ? findLocalFileReference(graph.nodes, fromFileId, moduleSpecifier, resolution)
      : undefined;

    const canFollowFile = file && file.id !== fromFileId;

    if (canFollowFile) {
      if (selectedNodeIds.includes(file.id)) {
        showSelectedFiles();
      }
      else {
        handleSelectFileFromDetails(file.id, true, undefined, showSelectedFiles);
      }
    }

    setReferenceSelection({ fileId: fromFileId, line });

    if (isRelative) {
      return;
    }

    const packageName = getNpmPackageName(moduleSpecifier);

    if (packageName) {
      const url = `https://www.npmjs.com/package/${packageName}`;

      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }, [
    graph,
    handleSelectFileFromDetails,
    resolution,
    selectedNodeIds,
    setReferenceSelection,
    showSelectedFiles,
  ]);
}
