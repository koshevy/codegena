import { measureElement, type VirtualizerOptions } from '@tanstack/react-virtual';
import { useCallback, useRef, useState } from 'react';

import { generatedFileEditorInsetRem } from '../file/generated-file-details-file.styles';

export interface NativeFileDimensions {
  frameHeight: number;
  isOnlyFile: boolean;
  maxHeight: number;
}

interface NativeFileDimensionsOptions {
  enabled: boolean;
  isOnlyFile: boolean;
  viewportRect: { height: number; width: number };
}

type MeasureFileRow = NonNullable<
  VirtualizerOptions<HTMLDivElement, HTMLDivElement>['measureElement']
>;

interface NativeFileMeasurement {
  dimensions?: NativeFileDimensions;
  measureRow: MeasureFileRow;
}

function readPixels(length: string): number {
  return Number(length.replace('px', ''));
}

export function useNativeFileDimensions({
  enabled,
  isOnlyFile,
  viewportRect,
}: NativeFileDimensionsOptions): NativeFileMeasurement {
  const [dimensions, setDimensions] = useState<NativeFileDimensions>();
  const measuredViewport = useRef('');
  const viewportKey = `${viewportRect.width}:${viewportRect.height}:${isOnlyFile}`;

  const measureRow = useCallback<MeasureFileRow>((row, entry, instance) => {
    const rowHeight = measureElement(row, entry, instance);

    if (!enabled || rowHeight === 0 || measuredViewport.current === viewportKey
      || row.dataset['detailsRow'] !== 'file') {
      return rowHeight;
    }

    const card = row.firstElementChild;
    const header = card?.firstElementChild;

    if (!card || !header) {
      return rowHeight;
    }

    const styles = getComputedStyle(card);
    const cardEdges = readPixels(styles.borderTopWidth)
      + readPixels(styles.borderBottomWidth)
      + readPixels(styles.paddingTop)
      + readPixels(styles.paddingBottom);

    const maxHeight = readPixels(styles.maxHeight)
      + (styles.boxSizing === 'border-box' ? 0 : cardEdges);

    const rootFontSize = readPixels(
      getComputedStyle(row.ownerDocument.documentElement).fontSize,
    );

    const frameHeight = header.getBoundingClientRect().height
      + cardEdges + rootFontSize * generatedFileEditorInsetRem;

    if (!Number.isFinite(maxHeight) || !Number.isFinite(frameHeight)) {
      return rowHeight;
    }

    // These dimensions are shared by every file card in this view.
    measuredViewport.current = viewportKey;
    setDimensions((current) => {
      if (current?.frameHeight === frameHeight && current.maxHeight === maxHeight
        && current.isOnlyFile === isOnlyFile) {
        return current;
      }

      return { frameHeight, isOnlyFile, maxHeight };
    });

    return rowHeight;
  }, [enabled, isOnlyFile, viewportKey]);

  return {
    dimensions: enabled && dimensions?.isOnlyFile === isOnlyFile ? dimensions : undefined,
    measureRow,
  };
}
