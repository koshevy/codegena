import type { MouseEvent, PointerEvent, TouchEvent } from 'react';
import { useCallback, useRef } from 'react';

interface TouchPosition {
  x: number;
  y: number;
}

interface PeelPreviewGestures {
  handleMouseDown: (event: MouseEvent) => void;
  handlePointerDown: (event: PointerEvent<HTMLElement>) => void;
  handleTap: (event: MouseEvent<HTMLDivElement>) => void;
  handleTouchEnd: (event: TouchEvent<HTMLDivElement>) => void;
  handleTouchStart: (event: TouchEvent<HTMLDivElement>) => void;
}

function handlePointerDown(event: PointerEvent<HTMLElement>): void {
  const { button, currentTarget, isPrimary, pointerId, target } = event;

  if (!isPrimary || button !== 0 || !(target instanceof Element)) {
    return;
  }

  const isPreviewBody = currentTarget.dataset['peelPreview'] === 'true';
  const pressedControl = isPreviewBody
    ? target
    : target.closest('button[aria-expanded="false"]');

  // Keep the press on the same surface when the preview scales.
  pressedControl?.setPointerCapture(pointerId);

  if (isPreviewBody) {
    event.preventDefault();
    event.stopPropagation();
  }
}

function handleMouseDown(event: MouseEvent): void {
  event.preventDefault();
  event.stopPropagation();
}

export function usePeelPreviewGestures(onOpen: () => void): PeelPreviewGestures {
  const touchStartRef = useRef<TouchPosition | null>(null);

  const handleTap = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    onOpen();
  }, [onOpen]);

  const handleTouchStart = useCallback((
    event: TouchEvent<HTMLDivElement>,
  ): void => {
    const touch = event.touches.item(0);

    touchStartRef.current = touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }, []);

  const handleTouchEnd = useCallback((
    event: TouchEvent<HTMLDivElement>,
  ): void => {
    const start = touchStartRef.current;
    const touch = event.changedTouches.item(0);

    touchStartRef.current = null;

    if (!start || !touch) {
      return;
    }

    const upwardDistance = start.y - touch.clientY;
    const sidewaysDistance = Math.abs(start.x - touch.clientX);

    if (upwardDistance > 48 && upwardDistance > sidewaysDistance) {
      onOpen();
    }
  }, [onOpen]);

  return {
    handleMouseDown,
    handlePointerDown,
    handleTap,
    handleTouchEnd,
    handleTouchStart,
  };
}
