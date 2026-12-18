import { type RefObject, useEffect } from 'react';

import { initializeOverlayScrollbars } from '../../scrolling';

/**
 * Applies the shared horizontal scrollbar to SVAR's timeline viewport.
 */
export function useThemedDateScrollbar(
  containerRef: RefObject<HTMLElement | null>,
  isChartReady: boolean,
): void {
  useEffect(() => {
    if (!isChartReady) {
      return;
    }

    const strip = containerRef.current?.querySelector<HTMLElement>('.wx-chart');

    if (!strip) {
      return;
    }

    const instance = initializeOverlayScrollbars({
      elements: { viewport: strip },
      target: strip,
    }, {
      scrollbars: {
        autoHide: 'never',
        theme: 'os-theme-codegena',
        visibility: 'auto',
      },
    });

    return () => instance.destroy();
  }, [
    containerRef,
    isChartReady,
  ]);
}
