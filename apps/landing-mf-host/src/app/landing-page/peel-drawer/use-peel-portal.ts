import type { RefObject } from 'react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface PeelPosition {
  documentTop: number;
  headerHeight: number;
  lineHeight: number;
}

interface PeelPortal {
  handleDrawerContentRef: (element: HTMLDivElement | null) => void;
  portalHost: HTMLDivElement;
  prepareForDrawer: () => PeelPosition | undefined;
  previewRef: RefObject<HTMLDivElement | null>;
}

function movePortalHost(
  portalHost: HTMLDivElement,
  destination: HTMLDivElement | null,
): void {
  if (!destination) {
    return;
  }

  const focusedElement = document.activeElement;
  const hasToRestoreFocus = focusedElement instanceof HTMLElement
    && portalHost.contains(focusedElement);

  destination.append(portalHost);

  if (hasToRestoreFocus) {
    focusedElement.focus({ preventScroll: true });
  }
}

/**
 * Moves the mounted preview while preserving its space and focus in the page.
 */
export function usePeelPortal(isExpanded: boolean): PeelPortal {
  const [portalHost] = useState(() => document.createElement('div'));
  const isRestoringFocusRef = useRef(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (isExpanded) {
      return;
    }

    isRestoringFocusRef.current = true;
    movePortalHost(portalHost, previewRef.current);
    previewRef.current?.style.removeProperty('min-height');
    returnFocusRef.current?.focus({ preventScroll: true });
    isRestoringFocusRef.current = false;
    returnFocusRef.current = null;
  }, [isExpanded, portalHost]);

  const prepareForDrawer = useCallback((): PeelPosition | undefined => {
    if (isRestoringFocusRef.current) {
      return undefined;
    }

    const focusedElement = document.activeElement;

    returnFocusRef.current = focusedElement instanceof HTMLElement
      && portalHost.contains(focusedElement)
      ? focusedElement
      : null;

    const preview = previewRef.current;

    if (preview) {
      preview.style.minHeight = `${preview.offsetHeight}px`;
    }

    const surface = preview?.querySelector('[data-peel-surface]');
    const header = surface?.firstElementChild;
    const line = surface?.querySelector<HTMLElement>('[data-line]');

    return {
      documentTop: window.scrollY,
      headerHeight: (header instanceof HTMLElement ? header.offsetHeight : 0)
        + (surface?.clientTop ?? 0),
      lineHeight: line?.offsetHeight ?? 0,
    };
  }, [portalHost]);

  const handleDrawerContentRef = useCallback((
    element: HTMLDivElement | null,
  ): void => {
    movePortalHost(portalHost, element);
  }, [portalHost]);

  return { handleDrawerContentRef, portalHost, prepareForDrawer, previewRef };
}
