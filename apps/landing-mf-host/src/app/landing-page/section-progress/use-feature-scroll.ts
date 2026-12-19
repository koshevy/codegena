import { transform } from 'motion';
import {
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { type RefObject, useLayoutEffect, useState } from 'react';

import { blobFullScale, getClosingBlobScale, mobileBlobFullScale } from './blob-growth';
import {
  getActiveStep,
  getBlobProgress,
  getFolderingProgress,
  getSectionProgress,
  getTerminalProgressPercent,
} from './feature-scroll-progress';
import { useIsBlobCoveringScreen } from './use-is-blob-covering-screen';
import {
  featureChapterStarts,
  finalHeadingScrollTop,
  mobileFeatureChapterStarts,
  peelEntranceScrollTop,
  promptReadyScrollTop,
} from '../feature-story';

const getMobileStoryProgress = transform(
  mobileFeatureChapterStarts,
  featureChapterStarts,
);

interface FeatureScrollState {
  activeStep: number;
  blobBackdropOpacity: MotionValue<number>;
  blobProgress: MotionValue<number>;
  blobScale: MotionValue<number> | number;
  folderingProgress: MotionValue<number>;
  isBlobCoveringScreen: boolean;
  isClosingSequence: boolean;
  shouldReduceMotion: boolean | null;
  sectionProgress: MotionValue<number>;
  stageBottomRadius: MotionValue<number>;
  stageScale: MotionValue<number>;
  stageTopRadius: MotionValue<number>;
  stageY: MotionValue<number>;
  terminalProgressPercent: number;
}

/**
 * Tracks the pinned stage and changes its copy only at story boundaries.
 */
export function useFeatureScroll(
  isNarrow: boolean,
  stageRef: RefObject<HTMLElement | null>,
  hasCssGradient: boolean,
): FeatureScrollState {
  const [activeStep, setActiveStep] = useState(0);
  const [terminalProgressPercent, setTerminalProgressPercent] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const isClosingSequence = activeStep >= 4;

  const { scrollYProgress: entranceProgress } = useScroll({
    offset: ['start end', 'start start'],
    target: stageRef,
  });

  const { scrollYProgress: scrollProgress } = useScroll({
    offset: ['start start', 'end end'],
    target: stageRef,
  });

  const { scrollYProgress: exitProgress } = useScroll({
    offset: ['end end', 'end start'],
    target: stageRef,
  });

  const { scrollY } = useScroll();

  const stageScale = useTransform(() => (
    (isNarrow ? 1 : 0.86 + entranceProgress.get() * 0.14)
    - exitProgress.get() * 0.14
  ));

  const stageTopRadius = useTransform(() => (
    isNarrow ? exitProgress.get() * 16 : (1 - entranceProgress.get()) * 36
  ));

  const stageBottomRadius = useTransform(() => (
    isNarrow ? stageTopRadius.get() : stageTopRadius.get() + exitProgress.get() * 36
  ));

  const stageY = useTransform(
    scrollY,
    [
      peelEntranceScrollTop,
      promptReadyScrollTop,
      finalHeadingScrollTop,
    ],
    [0, -100, 0],
  );

  const mobileStoryProgress = useTransform(
    scrollProgress,
    mobileFeatureChapterStarts,
    featureChapterStarts,
  );
  const storyProgress = isNarrow ? mobileStoryProgress : scrollProgress;
  const storyStep = useTransform(storyProgress, getActiveStep);
  const sectionProgress = useTransform(storyProgress, getSectionProgress);
  const blobProgress = useTransform(storyProgress, getBlobProgress);
  const fullBlobScale = hasCssGradient ? mobileBlobFullScale : blobFullScale;
  const closingBlobScale = useTransform(
    blobProgress,
    (progress) => getClosingBlobScale(progress, fullBlobScale),
  );

  const blobBackdropOpacity = useTransform(closingBlobScale, [3, fullBlobScale], [0, 1]);
  const folderingProgress = useTransform(storyProgress, getFolderingProgress);

  const isBlobCoveringScreen = useIsBlobCoveringScreen(
    isClosingSequence,
    closingBlobScale,
    fullBlobScale,
  );

  const terminalProgress = useTransform(
    storyProgress,
    getTerminalProgressPercent,
  );

  useMotionValueEvent(storyStep, 'change', setActiveStep);
  useMotionValueEvent(terminalProgress, 'change', setTerminalProgressPercent);

  useLayoutEffect(() => {
    // ScrollRestoration applies the saved position before the route's layout effects.
    const section = stageRef.current;

    if (!section || window.scrollY === 0) {
      return;
    }

    const { height, top } = section.getBoundingClientRect();
    const travel = height - window.innerHeight;

    if (travel <= 0) {
      return;
    }

    const progress = Math.max(0, Math.min(1, -top / travel));
    const restoredProgress = isNarrow ? getMobileStoryProgress(progress) : progress;

    scrollProgress.set(progress);
    storyStep.set(getActiveStep(restoredProgress));
    terminalProgress.set(getTerminalProgressPercent(restoredProgress));
  }, [isNarrow, scrollProgress, stageRef, storyStep, terminalProgress]);

  return {
    activeStep,
    blobBackdropOpacity,
    blobProgress,
    blobScale: isClosingSequence ? closingBlobScale : 1,
    folderingProgress,
    isBlobCoveringScreen,
    isClosingSequence,
    sectionProgress,
    shouldReduceMotion,
    stageBottomRadius,
    stageScale,
    stageTopRadius,
    stageY,
    terminalProgressPercent,
  };
}
