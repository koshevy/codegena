import clsx from 'clsx';
import { type MotionValue, useInView } from 'motion/react';
import type { ReactElement } from 'react';
import { useRef } from 'react';

import { useShader } from '../shader';
import {
  progressBlobClasses,
  progressBlobCanvasStyle,
  ProgressBlobStyles,
} from './progress-blob.styles';
import { useProgressBlobShader } from './use-progress-blob-shader';
import { useProgressPercent } from './use-progress-percent';

interface ProgressBlobProps {
  hasStaticAppearance: boolean;
  isPaused: boolean;
  scale: MotionValue<number> | number;
  sectionProgress: MotionValue<number>;
  shouldReduceMotion: boolean | null;
  hasCssGradient: boolean;
  verticalOffset: MotionValue<number> | MotionValue<string>;
}

/**
 * Tracks the active feature's scroll path down the centre of the stage.
 */
export function ProgressBlob({
  hasStaticAppearance,
  isPaused,
  scale,
  sectionProgress,
  shouldReduceMotion,
  hasCssGradient,
  verticalOffset,
}: ProgressBlobProps): ReactElement {
  const blobRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appearanceRef = hasCssGradient ? blobRef : canvasRef;
  const hasApproachedViewport = useInView(appearanceRef, {
    margin: hasCssGradient ? '0px' : '160px',
    once: true,
  });
  const progressPercent = useProgressPercent(sectionProgress);

  const {
    canRenderShader,
    handleShaderReady,
    handleShaderUnavailable,
    isShaderReady,
  } = useShader(!hasStaticAppearance && !hasCssGradient);

  const canLoadShader = canRenderShader && hasApproachedViewport;

  useProgressBlobShader({
    canvasRef,
    isEnabled: canLoadShader,
    isPaused,
    onReady: handleShaderReady,
    onUnavailable: handleShaderUnavailable,
    shouldReduceMotion,
  });

  const hasReadyShader = canRenderShader && isShaderReady;
  const shouldAnimateGradient = hasCssGradient && hasApproachedViewport;

  const renderedShader = canRenderShader && (
    <canvas
      aria-hidden
      className={progressBlobClasses.shader}
      ref={canvasRef}
      style={progressBlobCanvasStyle}
    />
  );

  return (
    <ProgressBlobStyles
      aria-label="Current feature scroll progress"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={progressPercent}
      className={clsx({
        [progressBlobClasses.animateGradient]: shouldAnimateGradient,
        [progressBlobClasses.gradient]: hasCssGradient,
        [progressBlobClasses.hasStaticAppearance]: hasStaticAppearance,
        [progressBlobClasses.paused]: isPaused,
      })}
      data-has-shader={hasReadyShader ? 'true' : 'false'}
      ref={blobRef}
      role="progressbar"
      style={{
        scale,
        y: verticalOffset,
      }}
    >
      {renderedShader}
    </ProgressBlobStyles>
  );
}
