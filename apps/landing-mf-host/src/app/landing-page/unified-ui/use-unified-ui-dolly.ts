import {
  useMotionValue,
  useTransform,
  type MotionProps,
  type MotionValue,
} from 'motion/react';
import type { RefObject } from 'react';
import { useCallback, useRef, useState } from 'react';

import type { MobileDollyStart } from './mobile-dolly';

export interface UnifiedUiDollyTarget {
  mobileCover?: MobileDollyStart;
  scale: number;
  specUrl: string;
  x: number;
  y: number;
}

interface UnifiedUiDolly {
  handleAnimationComplete: () => void;
  handleSelect: (specUrl: string, button: HTMLElement) => void;
  handleZoomUpdate: NonNullable<MotionProps['onUpdate']>;
  labelOpacity: MotionValue<number>;
  sceneOrigin: MotionValue<string>;
  sceneRef: RefObject<HTMLDivElement | null>;
  target: UnifiedUiDollyTarget | null;
}

/**
 * Moves the whole preview toward the chosen button before opening its demo.
 */
export function useUnifiedUiDolly(
  onOpenExample: (specUrl: string) => Promise<void>,
  isNarrow: boolean,
): UnifiedUiDolly {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<UnifiedUiDollyTarget | null>(null);
  const sceneOrigin = useMotionValue('center center');
  const zoomScale = useMotionValue(1);
  const labelOpacity = useTransform(zoomScale, [1, 3], [1, 0]);

  const handleSelect = useCallback((
    specUrl: string,
    element: HTMLElement,
  ): void => {
    const scene = sceneRef.current;

    if (!scene) {
      return;
    }

    const button = element.getBoundingClientRect();
    const bounds = scene.getBoundingClientRect();
    const centerX = button.left + button.width / 2;
    const centerY = button.top + button.height / 2;

    // Keep the selected pivot through the reverse animation.
    sceneOrigin.set(`${centerX - bounds.left}px ${centerY - bounds.top}px`);
    setTarget({
      mobileCover: isNarrow
        ? { bounds: button, color: getComputedStyle(element).backgroundColor }
        : undefined,
      scale: Math.max(
        window.innerWidth / button.width,
        window.innerHeight / button.height,
      ) * 1.2,
      specUrl,
      x: window.innerWidth / 2 - centerX,
      y: window.innerHeight / 2 - centerY,
    });
  }, [isNarrow, sceneOrigin]);

  const handleAnimationComplete = useCallback((): void => {
    if (!target) {
      return;
    }

    void onOpenExample(target.specUrl).finally(() => {
      // A cancelled navigation keeps the landing scene mounted.
      setTarget((current) => current === target ? null : current);
    });
  }, [
    onOpenExample,
    target,
  ]);

  const handleZoomUpdate = useCallback<NonNullable<MotionProps['onUpdate']>>(
    (latest): void => {
      const scale = latest['scale'];

      if (typeof scale === 'number') {
        zoomScale.set(scale);
      }
    },
    [zoomScale],
  );

  return {
    handleAnimationComplete,
    handleSelect,
    handleZoomUpdate,
    labelOpacity,
    sceneOrigin,
    sceneRef,
    target,
  };
}
