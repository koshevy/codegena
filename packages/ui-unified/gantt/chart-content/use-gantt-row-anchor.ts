import { useCallback, useRef } from 'react';

/**
 * Scrolls to the initial row fragment once its grid cell has mounted.
 */
export function useGanttRowAnchor(): (element: HTMLElement | null) => void {
  const hasScrolled = useRef(false);

  return useCallback((element) => {
    if (!element || hasScrolled.current) {
      return;
    }

    const fragment = decodeURIComponent(window.location.hash.slice(1));

    if (element.id === fragment) {
      hasScrolled.current = true;
      element.scrollIntoView();
    }
  }, []);
}
