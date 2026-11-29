import { type MotionValue, useMotionValueEvent } from 'motion/react';
import { useCallback, useMemo, useState } from 'react';

import {
  type TextSegment,
  scrambleText,
} from './scramble-text';
import {
  ideaText,
  introTransitionEnd,
  introTransitionStart,
  openingText,
} from './text';
import { useHydrationSnapshot } from '../../../hydration';
import { useShouldLimitEffects } from '../../shader';

interface ScrambledCopy {
  accessibleText: string;
  canFadeCopy: boolean;
  segments: TextSegment[];
}

const duration = introTransitionEnd - introTransitionStart;

/**
 * Keeps the center-out text change aligned with reversible hero scrolling.
 */
export function useScrambledCopy(
  scrollY: MotionValue<number>,
  shouldReduceMotion: boolean | null,
): ScrambledCopy {
  const shouldLimitEffects = useShouldLimitEffects();
  const hasScrollFade = useHydrationSnapshot(
    () => (
      CSS.supports('(-webkit-touch-callout: none) and (animation-timeline: scroll())')
    ),
    () => false,
  );
  const canFadeCopy = shouldLimitEffects && hasScrollFade;
  const shouldStepCopy = shouldReduceMotion || canFadeCopy;
  const [progress, setProgress] = useState(() => (
    Math.min(1, Math.max(0, (scrollY.get() - introTransitionStart) / duration))
  ));

  const handleScrollChange = useCallback((value: number): void => {
    const scrollProgress = (value - introTransitionStart) / duration;
    const nextProgress = Math.min(1, Math.max(0, scrollProgress));

    setProgress(shouldStepCopy ? Number(nextProgress >= 0.5) : nextProgress);
  }, [shouldStepCopy]);

  useMotionValueEvent(scrollY, 'change', handleScrollChange);

  const resolvedProgress = shouldStepCopy
    ? Number(progress >= 0.5)
    : progress;

  const accessibleText = resolvedProgress < 0.5
    ? openingText
    : ideaText;

  const segments = useMemo(() => (
    scrambleText(
      openingText,
      ideaText,
      resolvedProgress,
    )
  ), [resolvedProgress]);

  return { accessibleText, canFadeCopy, segments };
}
