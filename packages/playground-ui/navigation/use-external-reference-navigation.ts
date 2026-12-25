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
    latestWarningFocusRef,
    selectedNodeIds,
    setFocusedFileId,
    setFocusedWarning,
    setFocusRevision,
    setReferenceSelection,
  }: Pick<
    PlaygroundNavigationState,
    'latestWarningFocusRef'
    | 'selectedNodeIds'
    | 'setFocusedFileId'
    | 'setFocusedWarning'
    | 'setFocusRevision'
    | 'setReferenceSelection'
  >,
  handleSelectFileFromDetails: ReturnType<typeof usePlaygroundDetailsFileSelection>,
  setDetailsScope?: (scope: GeneratedFileDetailsScope) => void,
): GeneratedFileExternalReferenceHandler {
  const resolution = useContext(FileReferenceResolutionContext);

  return useCallback((fromFileId, { line, moduleSpecifier }): void => {
    const isRelative = isRelativeModuleSpecifier(moduleSpecifier);

    const file = isRelative
      ? findLocalFileReference(graph.nodes, fromFileId, moduleSpecifier, resolution)
      : undefined;

    if (file) {
      const selectReference = (): void => {
        setReferenceSelection({ fileId: fromFileId, line, targetFileId: file.id });
        setDetailsScope?.('selected');
        setFocusedFileId(file.id);
        setFocusRevision((revision) => revision + 1);
      };

      if (selectedNodeIds.includes(file.id)) {
        latestWarningFocusRef.current = undefined;
        setFocusedWarning(undefined);
        selectReference();
      }
      else {
        handleSelectFileFromDetails(file.id, true, undefined, selectReference);
      }

      return;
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
    latestWarningFocusRef,
    resolution,
    selectedNodeIds,
    setDetailsScope,
    setFocusedFileId,
    setFocusedWarning,
    setFocusRevision,
    setReferenceSelection,
  ]);
}
