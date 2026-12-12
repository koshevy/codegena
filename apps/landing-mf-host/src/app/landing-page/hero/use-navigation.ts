import { useLenis } from 'lenis/react';
import { type MotionValue, useMotionValueEvent } from 'motion/react';
import { type RefObject, useCallback, useState } from 'react';

import {
  finalHeadingScrollTop,
  promptReadyScrollTop,
} from '../feature-story';

interface NavigationState {
  handleSecondaryClick: () => void;
  isPromptReady: boolean;
}

/**
 * Scrolls to the installation prompt, then to the feature story.
 */
export function useNavigation(
  scrollY: MotionValue<number>,
  featureSectionsRef: RefObject<HTMLElement | null>,
): NavigationState {
  const lenis = useLenis();
  const [isPromptReady, setIsPromptReady] = useState(false);

  useMotionValueEvent(scrollY, 'change', (value) => {
    setIsPromptReady(value >= promptReadyScrollTop);
  });

  const handleSecondaryClick = useCallback((): void => {
    const target = isPromptReady
      ? featureSectionsRef.current?.offsetTop
      : finalHeadingScrollTop;

    if (target === undefined) {
      return;
    }

    if (lenis) {
      lenis.scrollTo(target);
    }
    else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  }, [
    featureSectionsRef,
    isPromptReady,
    lenis,
  ]);

  return {
    handleSecondaryClick,
    isPromptReady,
  };
}
