import {
  type MotionValue,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'motion/react';
import { type RefCallback, useCallback } from 'react';

import { blobSixthStart } from './blob-growth';

interface ProgressBlobPosition {
  stageRef: RefCallback<HTMLDivElement>;
  verticalOffset: MotionValue<number> | MotionValue<string>;
}

export function useProgressBlobOffset(
  progress: MotionValue<number>,
  isClosingSequence: boolean,
): ProgressBlobPosition {
  const stageHeight = useMotionValue(0);
  const stageRef = useCallback<RefCallback<HTMLDivElement>>((stage) => {
    if (!stage) {
      return;
    }

    const measureStage = (): void => stageHeight.set(stage.clientHeight);
    const observer = new ResizeObserver(measureStage);

    measureStage();
    observer.observe(stage);

    return () => observer.disconnect();
  }, [stageHeight]);

  // Travel follows the stage height, and the centering offset follows the blob's box.
  const stageTravel = useTransform(() => stageHeight.get() * progress.get());
  const blobOffset = useTransform(progress, [0, 1], [-50, 50]);
  const sectionY = useMotionTemplate`calc(${stageTravel}px + ${blobOffset}%)`;

  const closingPosition = useTransform(
    progress,
    [0, blobSixthStart / 2, blobSixthStart],
    [-0.2, 0.5, 0.7],
  );
  const closingY = useTransform(() => stageHeight.get() * closingPosition.get());

  return { stageRef, verticalOffset: isClosingSequence ? closingY : sectionY };
}
