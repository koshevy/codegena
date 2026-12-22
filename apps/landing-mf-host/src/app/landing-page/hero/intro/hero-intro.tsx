import Typography from '@mui/material/Typography';
import type { MotionValue } from 'motion/react';
import { div as MotionDiv, span as MotionSpan } from 'motion/react-m';
import { lazy, type ReactElement, Suspense } from 'react';

import {
  heroIntroClasses,
  HeroIntroStyles,
} from './hero-intro.styles';
import {
  ideaText,
  openingText,
} from './text';
import { useTransition } from './use-transition';

const Prompt = lazy(async () => {
  const { Prompt: PromptView } = await import('./prompt');

  return { default: PromptView };
});

interface HeroIntroProps {
  canLoadPrompt: boolean;
  scrollY: MotionValue<number>;
  shouldReduceMotion: boolean | null;
}

/**
 * Reveals the installation command and AI prompt after the opening copy.
 */
export function HeroIntro({
  canLoadPrompt,
  scrollY,
  shouldReduceMotion,
}: HeroIntroProps): ReactElement {
  const {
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
  } = useTransition(scrollY, shouldReduceMotion);

  const rootMotionStyle = shouldReduceMotion ? undefined : { y: rootY };

  const copyMotionStyle = shouldReduceMotion
    ? { visibility: copyVisibility }
    : {
        opacity: copyOpacity,
        scale: copyScale,
        visibility: copyVisibility,
      };

  const replacementMotionStyle = shouldReduceMotion
    ? { visibility: replacementVisibility }
    : { visibility: replacementVisibility, y: replacementY };

  const installMotionStyle = shouldReduceMotion
    ? undefined
    : { opacity: installOpacity, scale: installScale, y: installY };

  const promptMotionStyle = shouldReduceMotion
    ? undefined
    : { opacity: promptOpacity, scale: promptScale, y: promptY };

  const renderedCopyFade = (
    <span
      aria-hidden
      className={heroIntroClasses.copyFade}
    >
      <MotionSpan
        style={{ opacity: openingOpacity }}
      >
        {openingText}
      </MotionSpan>
      <MotionSpan
        className={heroIntroClasses.idea}
        style={{ opacity: ideaOpacity }}
      >
        {ideaText}
      </MotionSpan>
    </span>
  );

  const renderedCopy = (
    <MotionDiv
      className={heroIntroClasses.copy}
      style={copyMotionStyle}
    >
      <p>
        <span
          className={heroIntroClasses.accessible}
        >
          {accessibleText}
        </span>
        {renderedCopyFade}
      </p>
    </MotionDiv>
  );

  const renderedInstall = (
    <MotionDiv style={installMotionStyle}>
      <Typography
        className={heroIntroClasses.install}
        component="code"
      >
        npx oas3ts --help
      </Typography>
    </MotionDiv>
  );

  const renderedPrompt = canLoadPrompt && (
    <MotionDiv
      className={heroIntroClasses.prompt}
      style={promptMotionStyle}
    >
      <Suspense fallback={null}>
        <Prompt />
      </Suspense>
    </MotionDiv>
  );

  const renderedReplacement = (
    <MotionDiv
      className={heroIntroClasses.replacement}
      style={replacementMotionStyle}
    >
      {renderedInstall}
      {renderedPrompt}
    </MotionDiv>
  );

  return (
    <MotionDiv style={rootMotionStyle}>
      <HeroIntroStyles
        className={heroIntroClasses.root}
      >
        <p
          aria-hidden
          className={heroIntroClasses.measure}
        >
          {openingText}
        </p>
        <p
          aria-hidden
          className={heroIntroClasses.measure}
        >
          {ideaText}
        </p>
        {renderedCopy}
        {renderedReplacement}
      </HeroIntroStyles>
    </MotionDiv>
  );
}
