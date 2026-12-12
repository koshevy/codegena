import type { ReactFlowInstance, ReactFlowProps } from '@xyflow/react';
import {
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
} from 'react';

interface PreserveGraphScreenPosition {
  canvasRef: RefObject<HTMLDivElement | null>;
  viewportHandlers: Pick<
    ReactFlowProps,
    'onInit' | 'onMove' | 'onMoveEnd' | 'onMoveStart'
  >;
}

/**
 * Keeps graph content at the same screen position during an idle canvas resize.
 */
export function usePreserveGraphScreenPosition(
  onGraphInit: (instance: ReactFlowInstance) => void,
): PreserveGraphScreenPosition {
  const canvasRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<ReactFlowInstance | null>(null);
  const isViewportMovingRef = useRef(false);

  const handleViewportMove = useCallback((): void => {
    isViewportMovingRef.current = true;
  }, []);

  const handleViewportMoveEnd = useCallback((): void => {
    isViewportMovingRef.current = false;
  }, []);

  const handleGraphInit = useCallback((instance: ReactFlowInstance): void => {
    instanceRef.current = instance;
    isViewportMovingRef.current = false;
    onGraphInit(instance);
  }, [
    onGraphInit,
  ]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    let previousLeft = canvas.getBoundingClientRect().left;
    const observer = new ResizeObserver(() => {
      const currentLeft = canvas.getBoundingClientRect().left;
      const offset = previousLeft - currentLeft;

      previousLeft = currentLeft;

      if (offset === 0 || !instanceRef.current || isViewportMovingRef.current) {
        return;
      }

      const instance = instanceRef.current;
      const viewport = instance.getViewport();

      void instance.setViewport({
        ...viewport,
        x: viewport.x + offset,
      });
    });

    observer.observe(canvas);

    return () => observer.disconnect();
  }, []);

  return {
    canvasRef,
    viewportHandlers: {
      onInit: handleGraphInit,
      onMove: handleViewportMove,
      onMoveEnd: handleViewportMoveEnd,
      onMoveStart: handleViewportMove,
    },
  };
}
