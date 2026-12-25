import type { RefObject } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { type PeelPosition, usePeelPortal } from './use-peel-portal';

interface PeelDrawerState {
  position: PeelPosition | undefined;
  handleClose: () => void;
  handleDrawerExited: () => void;
  handleDrawerContentRef: (element: HTMLDivElement | null) => void;
  handleOpen: () => void;
  isExpanded: boolean;
  isOpen: boolean;
  portalHost: HTMLDivElement;
  previewAnchorRef: RefObject<HTMLSpanElement | null>;
  previewRef: RefObject<HTMLDivElement | null>;
}

export function usePeelDrawer(): PeelDrawerState {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<PeelPosition>();
  const isExpanded = position !== undefined;
  const previewAnchorRef = useRef<HTMLSpanElement>(null);

  const {
    handleDrawerContentRef,
    portalHost,
    prepareForDrawer,
    previewRef,
  } = usePeelPortal(isExpanded);

  const handleOpen = useCallback((): void => {
    if (isExpanded) {
      return;
    }

    const nextPosition = prepareForDrawer();

    if (nextPosition) {
      setPosition(nextPosition);
      setIsOpen(true);
    }
  }, [isExpanded, prepareForDrawer]);

  const handleClose = useCallback((): void => {
    setIsOpen(false);
  }, []);

  const handleDrawerExited = useCallback((): void => {
    setPosition(undefined);
  }, []);

  useEffect(() => {
    const narrowScreen = window.matchMedia('(max-width: 700px)');

    function resetDrawer(): void {
      setIsOpen(false);
      setPosition(undefined);
    }

    narrowScreen.addEventListener('change', resetDrawer);

    return () => {
      narrowScreen.removeEventListener('change', resetDrawer);
    };
  }, []);

  return {
    handleClose,
    handleDrawerContentRef,
    handleDrawerExited,
    handleOpen,
    isExpanded,
    isOpen,
    portalHost,
    position,
    previewAnchorRef,
    previewRef,
  };
}
