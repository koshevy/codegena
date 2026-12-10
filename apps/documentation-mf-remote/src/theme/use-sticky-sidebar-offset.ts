import { type RefObject, useLayoutEffect, useRef } from 'react';

const offsetProperty = '--documentation-sidebar-offset';

/**
 * Lets the document scroll a tall sidebar between its two sticky edges.
 */
export function useStickySidebarOffset(): RefObject<HTMLDivElement | null> {
  const sidebarRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const frame = sidebarRef.current?.parentElement;

    if (!frame) {
      return;
    }

    let previousScrollY = 0;
    let offset = 0;
    let lowerEdge = 0;

    const setOffset = (nextOffset: number): void => {
      if (nextOffset === offset) {
        return;
      }

      offset = nextOffset;
      frame.style.setProperty(offsetProperty, `${offset}px`);
    };

    const updateOffset = (): void => {
      const scrollY = Math.max(0, window.scrollY);
      const scrollDelta = scrollY - previousScrollY;

      previousScrollY = scrollY;
      setOffset(Math.min(0, Math.max(lowerEdge, offset - scrollDelta)));
    };

    const updateBounds = (): void => {
      const wasBottomPinned = lowerEdge < 0 && offset === lowerEdge;

      lowerEdge = Math.min(0, window.innerHeight - frame.getBoundingClientRect().height);

      if (wasBottomPinned) {
        setOffset(lowerEdge);
      }

      updateOffset();
    };

    const observer = new ResizeObserver(updateBounds);
    const viewport = window.visualViewport;

    observer.observe(frame, { box: 'border-box' });
    viewport?.addEventListener('resize', updateBounds);
    window.addEventListener('scroll', updateOffset, { passive: true });
    updateBounds();

    return () => {
      observer.disconnect();
      viewport?.removeEventListener('resize', updateBounds);
      window.removeEventListener('scroll', updateOffset);
      frame.style.removeProperty(offsetProperty);
    };
  }, []);

  return sidebarRef;
}
