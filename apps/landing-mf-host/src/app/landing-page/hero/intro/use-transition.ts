import useMediaQuery from '@mui/material/useMediaQuery';
import {
  cubicBezier,
  type MotionValue,
  reverseEasing,
  useMotionValueEvent,
  useTransform,
} from 'motion/react';
import { useState } from 'react';

import { ideaText, introTransitionEnd, introTransitionStart, openingText } from './text';

interface TransitionState {
  accessibleText: string;
  copyOpacity: MotionValue<number>;
  copyScale: MotionValue<number>;
  copyVisibility: MotionValue<'hidden' | 'visible'>;
  ideaOpacity: MotionValue<number>;
  installOpacity: MotionValue<number>;
  installScale: MotionValue<number>;
  installY: MotionValue<string>;
  openingOpacity: MotionValue<number>;
  promptOpacity: MotionValue<number>;
  promptScale: MotionValue<number>;
  promptY: MotionValue<string>;
  replacementVisibility: MotionValue<'hidden' | 'visible'>;
  replacementY: MotionValue<string>;
  rootY: MotionValue<string>;
}

// Match the middle section's speed at the end of the opening ease.
const installEaseIn = cubicBezier(1 / 3, 0, 2 / 3, 2 / 3);
const installTravelStops = [0, 0.25, 0.75, 1];
const installTravelEase = [
  installEaseIn,
  (value: number): number => value,
  reverseEasing(installEaseIn),
];

/**
 * Replaces the completed intro with a command and prompt as the hero scrolls.
 */
export function useTransition(
  scrollY: MotionValue<number>,
  shouldReduceMotion: boolean | null,
): TransitionState {
  const isNarrow = useMediaQuery('(max-width: 700px)');

  const progress = useTransform(
    scrollY,
    [introTransitionStart, introTransitionEnd],
    [0, 1],
  );
  const copyText = useTransform(progress, (value) => (
    value < 0.5 ? openingText : ideaText
  ));
  const [accessibleText, setAccessibleText] = useState(() => copyText.get());

  useMotionValueEvent(copyText, 'change', setAccessibleText);

  const ideaOpacity = useTransform(progress, (value) => (
    shouldReduceMotion ? Number(value >= 0.5) : value
  ));
  const openingOpacity = useTransform(ideaOpacity, (opacity) => 1 - opacity);

  const rootY = useTransform(scrollY, [50, 800], ['0vh', '-18vh']);

  const copyScale = useTransform(
    scrollY,
    [50, 800],
    [1, isNarrow ? 1.1 : 1.4],
  );

  const copyOpacity = useTransform(scrollY, [500, 560], [1, 0]);

  const copyVisibility = useTransform(scrollY, (value) => (
    value < (shouldReduceMotion ? 500 : 560) ? 'visible' : 'hidden'
  ));

  const replacementVisibility = useTransform(scrollY, (value) => (
    value < 500 ? 'hidden' : 'visible'
  ));

  const replacementY = useTransform(
    scrollY,
    [500, 790],
    ['calc(0vh + 0rem)', 'calc(-20vh + 1rem)'],
  );

  const installOpacity = useTransform(scrollY, [500, 590], [0, 1]);
  const installTravel = useTransform(
    installOpacity,
    installTravelStops,
    installTravelStops,
    { ease: installTravelEase },
  );
  const installScale = useTransform(installTravel, [0, 1], [0.92, 1]);
  const installY = useTransform(installTravel, [0, 1], ['1.5rem', '0rem']);
  const promptFadeStart = 540;
  const promptFadeEnd = isNarrow ? promptFadeStart + (790 - promptFadeStart) / 1.5 : 790;
  const promptOpacity = useTransform(scrollY, [promptFadeStart, promptFadeEnd], [0, 1]);
  const promptScale = useTransform(scrollY, [540, 790], [0.96, 1]);
  const promptY = useTransform(scrollY, [540, 790], ['2rem', '0rem']);

  return {
    accessibleText,
    copyOpacity,
    copyScale,
    copyVisibility,
    ideaOpacity,
    installOpacity,
    installScale,
    installY,
    openingOpacity,
    promptOpacity,
    promptScale,
    promptY,
    replacementVisibility,
    replacementY,
    rootY,
  };
}
